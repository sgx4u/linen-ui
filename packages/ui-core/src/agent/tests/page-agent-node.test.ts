import { expect, test } from "vitest";
import { agentCards, definitionsByName, pageOutline } from "../outline.js";
import {
    callPageAgentTool,
    pageAgentPrompt,
    pageAgentTools,
} from "../page-agent.js";
import { scriptGrammar } from "../script-grammar.js";
import { filledSession, pageSession } from "./page-agent-fixture.js";

test("the page tool is change_page, with the script grammar as its description", () => {
    expect(pageAgentTools.map((tool) => tool.name)).toEqual(["change_page"]);
    expect(pageAgentTools[0]?.description).toBe(scriptGrammar);
    expect(pageAgentTools[0]?.description).toContain("Change the page with a line script, one change per line");
    expect(pageAgentTools[0]?.description).toContain("An id is easy to misread. Name a Node that has words of its own by a match");
    expect(pageAgentTools[0]?.description).not.toContain("always target");
    expect(pageAgentTools[0]?.description).not.toContain("linen-app");
    expect(pageAgentTools[0]?.schema).toEqual({
        type: "object",
        properties: { script: { type: "string" } },
        required: ["script"],
        additionalProperties: false,
    });
});

test("change_page applies a script", () => {
    const session = filledSession();
    const named = callPageAgentTool({
        session,
        name: "change_page",
        input: { script: 'set b1 label="Save"' },
    });
    expect(named.applied).toBe(true);
    expect(named.session.document.nodes["b1"]?.props["label"]).toBe("Save");
});

test("an unknown tool name and malformed input are answered", () => {
    const session = pageSession();
    const unknown = callPageAgentTool({
        session,
        name: "paint_page",
        input: {},
    });
    expect(unknown.applied).toBe(false);
    expect(unknown.session).toBe(session);
    expect(unknown.output).toBe('Tool "paint_page" is not defined');

    const malformed = callPageAgentTool({
        session,
        name: "change_page",
        input: { script: 1 },
    });
    expect(malformed.applied).toBe(false);
    expect(malformed.output).toContain("script must be a string");

    const unread = callPageAgentTool({
        session,
        name: "change_page",
        input: { note: true },
    });
    expect(unread.applied).toBe(false);

    for (const input of [undefined, null, "set b1 label=Save"]) {
        const { applied, output } = callPageAgentTool({
            session,
            name: "change_page",
            input,
        });
        expect(applied).toBe(false);
        expect(output).toBe("REJECTED, nothing changed. Line 1: script must be a string");
    }

    const listed = callPageAgentTool({
        session,
        name: "change_page",
        input: [{ script: "set b1 label=Save" }],
    });
    expect(listed.applied).toBe(false);
});

test("pageAgentPrompt puts stable cards in system and the Outline before the request", () => {
    const session = filledSession();
    const prompt = pageAgentPrompt({
        request: "Highlight the plan",
        document: session.document,
        components: session.components,
    });
    const byName = definitionsByName(session.components);
    const page = pageOutline(session.document, byName);

    expect(prompt.system.startsWith("You change a page of an app.")).toBe(true);
    expect(prompt.system).not.toContain("home page");
    expect(prompt.system).toContain(agentCards(byName));
    expect(prompt.system).toContain("Dialog (children any):");
    expect(prompt.system).toContain("Link (children Badge|Text):");
    expect(prompt.system).toContain("Slot (children any)");
    expect(prompt.system).not.toContain(" — ");
    expect(prompt.system).not.toContain(scriptGrammar);
    expect(prompt.message).toBe(`${page}\n\nHighlight the plan`);
    expect(prompt.message).not.toContain("Components (");

    const other = pageAgentPrompt({
        request: "Add a Dialog",
        document: session.document,
        components: session.components,
    });
    expect(other.system).toBe(prompt.system);
    expect(other.message.startsWith(`${page}\n\n`)).toBe(true);
});

test("pageAgentPrompt with answer text puts the grammar before the cards", () => {
    const session = filledSession();
    const prompt = pageAgentPrompt({
        request: "Highlight the plan",
        document: session.document,
        components: session.components,
        answer: "text",
    });
    const tool = pageAgentPrompt({
        request: "Highlight the plan",
        document: session.document,
        components: session.components,
        answer: "tool",
    });

    expect(prompt.system).toContain("Answer with the script only: no other words and no code fence.");
    expect(prompt.system.indexOf(scriptGrammar)).toBeGreaterThan(-1);
    expect(prompt.system.indexOf(scriptGrammar)).toBeLessThan(
        prompt.system.indexOf("Components ("),
    );
    expect(prompt.system).not.toContain(" — ");
    expect(prompt.message).toBe(tool.message);
    expect(tool.system).toContain("change_page");
});

test("a conversation goes on with the request alone while the page reads the same", () => {
    const { session, output } = callPageAgentTool({
        session: filledSession(),
        name: "change_page",
        input: { script: "add into n1\n Text text=New" },
    });
    const { document, components } = session;
    /** The prompt for one request on `document`, after `conversation`. */
    const ask = (
        conversation?: Parameters<typeof pageAgentPrompt>[0]["conversation"],
    ) =>
        pageAgentPrompt({
            request: "Add a Button",
            document,
            components,
            ...(conversation === undefined ? {} : { conversation }),
        });
    const first = ask();
    const page = first.message.replace("\n\nAdd a Button", "");
    expect(first.fresh).toBe(true);
    expect(output).toContain("Text text=New");

    const next = ask({
        document: structuredClone(document),
        length: 2 * page.length,
    });
    expect(next).toEqual({
        system: first.system,
        message: "Add a Button",
        fresh: false,
    });

    // Too long, then a page something else changed.
    expect(ask({ document, length: 2 * page.length + 1 })).toEqual(first);
    expect(
        ask({ document: filledSession().document, length: page.length }),
    ).toEqual(first);
});

test("change_page checks the script against the request", () => {
    const session = filledSession();
    const result = callPageAgentTool({
        session,
        name: "change_page",
        input: { script: "set b1 label=Save" },
        request: 'Rename the first "Open" button to "Store"',
    });

    expect(result.applied).toBe(false);
    expect(result.session).toBe(session);
    expect(result.output).toBe('REJECTED, nothing changed. The request names "Store", which is not on the page after this script.');
});
