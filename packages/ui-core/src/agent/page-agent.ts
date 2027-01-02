/**
 * The page tool, the call that runs it, and the prompt that opens a
 * page edit.
 */

import type { ComponentDefinitionType } from "../definitions/definition.type.js";
import type { PageDocumentType } from "../page/page-document.js";
import { applyScript } from "./apply-script.js";
import {
    rejectedAnswer,
    type AgentSessionType,
    type PageChangeResultType,
} from "./change-page.js";
import { agentCards, definitionsByName, pageOutline } from "./outline.js";
import { scriptGrammar } from "./script-grammar.js";

/** A tool as a model is given it. */
export type AgentToolType = {
    /** The name a call gives to run the tool. */
    readonly name: string;
    /** The text that tells a model what the tool does. */
    readonly description: string;
    /** The JSON Schema of the input. */
    readonly schema: {
        /** A tool's input is always an object. */
        readonly type: "object";
        /** The text properties of the input, by name. */
        readonly properties: Readonly<
            Record<string, { readonly type: "string" }>
        >;
        /** The names of the properties an input must have. */
        readonly required: readonly string[];
        /** An input has no property outside `properties`. */
        readonly additionalProperties: false;
    };
};

/**
 * The tool that changes a page with a line script.
 */
export const pageAgentTools: readonly AgentToolType[] = [
    {
        name: "change_page",
        description: scriptGrammar,
        schema: {
            type: "object",
            properties: { script: { type: "string" } },
            required: ["script"],
            additionalProperties: false,
        },
    },
];

/**
 * Runs a tool call of a model: `change_page` is `applyScript`. An unknown
 * name, or input without a script, is answered and does not throw. A
 * rejected change returns the same session.
 *
 * @returns The text, the session, and whether a Batch was applied.
 *
 * @example
 * callPageAgentTool({
 *     session,
 *     name: "change_page",
 *     input: { script: 'set b1 label="Save"' },
 * });
 *
 * @see {@link pageAgentTools}
 * @see {@link applyScript}
 */
export function callPageAgentTool(call: {
    /** The session whose document is changed. */
    readonly session: AgentSessionType;
    /** The tool name the model gave. */
    readonly name: string;
    /** The input the model gave, as the provider parsed it. */
    readonly input: unknown;
    /** The request the call answers, checked as `applyScript` checks it. */
    readonly request?: string;
}): PageChangeResultType {
    const { name, input, ...rest } = call;
    if (name !== "change_page") {
        return {
            output: `Tool "${name}" is not defined`,
            session: call.session,
            applied: false,
        };
    }

    const script = (input as { readonly script?: unknown } | null | undefined)
        ?.script;
    if (typeof script !== "string") {
        return rejectedAnswer({
            session: call.session,
            line: 1,
            reason: "script must be a string",
        });
    }

    return applyScript({ ...rest, script });
}

/**
 * Input of `pageAgentPrompt`.
 */
export type PageAgentPromptInputType = {
    /** The edit the agent is asked to make. */
    readonly request: string;
    /** The Page document the agent reads. */
    readonly document: PageDocumentType;
    /** The Definitions the cards are written from. */
    readonly components: readonly ComponentDefinitionType[];
    /**
     * `"tool"` asks for one `change_page` call. `"text"` asks for the
     * script only, and puts the grammar in the system text.
     *
     * @defaultValue `"tool"`
     */
    readonly answer?: "tool" | "text";
    /**
     * The conversation the request follows. Left out, the message opens
     * a new one.
     */
    readonly conversation?: {
        /** The page as the last answer of the conversation left it. */
        readonly document: PageDocumentType;
        /** The characters of all its messages and answers, not `system`. */
        readonly length: number;
    };
};

/**
 * The system text and the message of a page edit. `system` is
 * the instructions and the card of every listed Component, the same
 * for every request and every page of an app. With `answer: "text"`,
 * `system` also holds the script grammar, and the instructions ask
 * for the script only.
 *
 * `message` is the Outline of the page, a blank line, and the request,
 * and `fresh` is true: it opens a new conversation. In a `conversation`
 * whose page still reads the same, `message` is the request alone and
 * `fresh` is false: the model follows the page from the answers of
 * `applyScript`, which the Harness sends it. A conversation longer than
 * twice the Outline is not continued. When the provider's cache of it
 * has expired, the Harness leaves `conversation` out.
 *
 * @returns `system`, `message` and `fresh`.
 *
 * @example
 * pageAgentPrompt({ request: "Add a Button", document, components });
 *
 * @see {@link scriptGrammar}
 */
export function pageAgentPrompt(input: PageAgentPromptInputType): {
    /** The system text, the same for every page and request of an app. */
    readonly system: string;
    /** The user message to send. */
    readonly message: string;
    /** Whether the message opens a new conversation. */
    readonly fresh: boolean;
} {
    const {
        request,
        document,
        components,
        answer = "tool",
        conversation,
    } = input;
    const byName = definitionsByName(components);
    const page = pageOutline(document, byName);
    const fresh =
        conversation === undefined ||
        conversation.length > 2 * page.length ||
        pageOutline(conversation.document, byName) !== page;
    const rules =
        answer === "text"
            ? `The Outline of the page is in the message. Answer with the script only: no other words and no code fence.\n\n${scriptGrammar}`
            : "The cards of every Component follow. The Outline of the page is in the message. Send every change in one change_page call and write nothing else: the run ends when it applies.";

    return {
        system: `You change a page of an app. The page is a tree of Nodes, each with an id, a Component type and Props.\n${rules}\n\n${agentCards(byName)}`,
        message: fresh ? `${page}\n\n${request}` : request,
        fresh,
    };
}
