import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";
import { ANSWERS } from "./_data/agent-answers.data";

import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { CodeBlock } from "@/components/ui/code-block";
import { List, ListItem } from "@/components/ui/list";
import {
    Guide,
    GuideSection,
    GuideTable,
    GuideText,
} from "../_components/Guide";
import { AgentPageDemo } from "./_components/AgentPageDemo";

export const metadata = createMetadata(
    "Pages an AI Agent Can Edit",
    "Store a page as data and let an AI agent change it with short, checked lines, using your own components.",
);

const CREATE = `import { createPageDocument, createPageHistory } from "linen-ui";
import { catalog, definitions } from "@/components/ui/catalog";

let session = {
    document: createPageDocument({
        catalog,
        type: "Card",
        props: { title: "Release notes" },
    }),
    catalog,
    components: definitions,
    history: createPageHistory(50),
};`;

const ASK = `import { applyScript, pageAgentPrompt } from "linen-ui";

const request = "Add a green badge that says New";

const { system, message } = pageAgentPrompt({
    request,
    document: session.document,
    components: session.components,
    answer: "text",
});

// Send both texts to the model of your choice.
const script = await askYourModel({ system, message });

const result = applyScript({ session, script, request });
if (result.applied) session = { ...session, ...result.session };
else console.log(result.output); // Says which line is wrong, and why.`;

const DRAW = `"use client";

import type { PageDocumentType } from "linen-ui";
import { renderPage } from "linen-ui/react";
import { components } from "@/components/ui/components";

export function AgentPage({ document }: { document: PageDocumentType }) {
    const { element } = renderPage({ document, registry: components });

    return element;
}`;

const BATCH = `import { applyBatch } from "linen-ui";

const outcome = applyBatch({
    document: session.document,
    catalog,
    batch: [
        { op: "add", parent: "n1", index: 0, type: "Badge", props: { label: "New" } },
        { op: "update", id: "n1", props: { title: "What is new" } },
    ],
});`;

const UNDO = `import { undoBatch } from "linen-ui";

const outcome = undoBatch({ document: session.document, history: session.history });`;

/** The five Operations of a page. */
const OPERATIONS = [
    ["add", "Puts a new component in the page"],
    ["update", "Changes the props of a component"],
    ["remove", "Takes a component and all that is in it away"],
    ["move", "Gives a component another place"],
    ["setStyle", "Sets a style to a color or size of your theme"],
];

/** Renders the guide about pages that are stored as data. */
export default function AgentPagesPage(): JSX.Element {
    return (
        <Guide
            name="agent-pages"
            title="Pages an AI Agent Can Edit"
            intro="In your own product, an AI agent can build and change pages for your users. It does not write code. It answers with a few short lines, each is checked, and only your components can be used."
        >
            <GuideSection id="try-it" title="Try it">
                <GuideText>
                    These lines are what a model answers. Press one, or write
                    your own. This is the real engine, running in your browser,
                    with no model behind it.
                </GuideText>
                <AgentPageDemo answers={ANSWERS} />
            </GuideSection>

            <GuideSection id="how" title="How it works">
                <List as="ol" className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        A page is data: a tree of components, each with an id
                        and its props.
                    </ListItem>
                    <ListItem>
                        The model reads a short outline of that tree and a list
                        of the components you allow.
                    </ListItem>
                    <ListItem>
                        It answers with a script, one change for each line.
                    </ListItem>
                    <ListItem>
                        The library checks the script. It applies as a whole or
                        not at all, and says what is wrong.
                    </ListItem>
                </List>
            </GuideSection>

            <GuideSection id="create" title="1. Create a page">
                <GuideText>
                    Add some components first. The command also writes
                    &quot;catalog.ts&quot;, the list of what an agent may use.
                </GuideText>
                <CommandTabs
                    label="Command that adds the components"
                    commands={getLibraryCommands("add card-module button badge text")}
                />
                <CodeBlock
                    label="Create a page"
                    code={CREATE}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="ask" title="2. Ask a model for a change">
                <GuideText>
                    This part runs on your server, where your key is safe. It
                    works with any model that answers with text.
                </GuideText>
                <CodeBlock
                    label="Ask a model for a change"
                    code={ASK}
                    className="mbs-3"
                />
                <GuideText>
                    For a model that calls tools, &quot;pageAgentTools&quot;
                    describes the tool and &quot;callPageAgentTool&quot; runs
                    it.
                </GuideText>
            </GuideSection>

            <GuideSection id="draw" title="3. Draw the page">
                <CodeBlock
                    label="Draw the page"
                    code={DRAW}
                    className="mbs-3"
                />
                <GuideText>
                    Check a page that comes from a database or a request with
                    &quot;pageDocumentProblem&quot; before you draw it.
                </GuideText>
            </GuideSection>

            <GuideSection id="operations" title="The five changes">
                <GuideText>
                    Every change is made of these. Your own code can use them
                    too, for example in an editor.
                </GuideText>
                <GuideTable
                    label="The five changes"
                    head={["Name", "What it does"]}
                    rows={OPERATIONS}
                />
                <CodeBlock
                    label="Apply two changes"
                    code={BATCH}
                    className="mbs-3"
                />
            </GuideSection>

            <GuideSection id="undo" title="Undo">
                <GuideText>
                    A script is one step of the history, so one undo takes all
                    of it back.
                </GuideText>
                <CodeBlock label="Undo" code={UNDO} className="mbs-3" />
            </GuideSection>

            <GuideSection id="tips" title="Good to know">
                <List className="ms-4 mbs-3 space-y-2">
                    <ListItem>
                        To keep a component from the agent, write &quot;catalog:
                        false&quot; in its definition file.
                    </ListItem>
                    <ListItem>
                        Styles are off until you name the ones you allow, so an
                        agent cannot write a color of its own.
                    </ListItem>
                    <ListItem>
                        Keep rows of a database out of the page. Make a
                        component of your own that loads them, and let the agent
                        place it.
                    </ListItem>
                    <ListItem>
                        To show the work of an agent to your users, see{" "}
                        <SiteLink href="/docs/elements/agent">Agent</SiteLink>{" "}
                        and <SiteLink href="/docs/elements/chat">Chat</SiteLink>
                        .
                    </ListItem>
                </List>
            </GuideSection>
        </Guide>
    );
}
