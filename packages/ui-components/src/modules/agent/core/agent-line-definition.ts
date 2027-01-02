/**
 * The AgentLine's Definition: one line of an Agent in a page document. It draws one
 * of the Parts of an Agent, which have the classes, by its `kind`.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** What an AgentLine tells about. */
export type AgentLineKindType = (typeof agentLineProps.kind.values)[number];

/** The Props of the AgentLine: the source of their values and defaults. */
export const agentLineProps = {
    kind: {
        type: "enum",
        values: [
            "tool",
            "reasoning",
            "steps",
            "plan",
            "queue",
            "task",
            "sources",
            "subagent",
            "terminal",
            "stack-trace",
        ],
        default: "tool",
    },
    title: { type: "text" },
    status: {
        type: "enum",
        values: ["done", "running", "error"],
        default: "done",
    },
    input: { type: "text" },
    output: { type: "text" },
    items: { type: "text-list" },
    completed: { type: "number", min: 0, whole: true },
    urls: { type: "text-list", format: "url" },
} as const;

/** The AgentLine: one thing an AI agent did, which opens the details of it. */
export const agentLineDefinition: ComponentDefinitionType<
    typeof agentLineProps
> = /* @__PURE__ */ defineComponent({
    name: "AgentLine",
    description: "One thing an AI agent did.",
    pattern: "static",
    parts: { root: { element: "li" } },
    children: ["AgentLine"],
    props: agentLineProps,
    classes: { base: "min-w-0" },
});
