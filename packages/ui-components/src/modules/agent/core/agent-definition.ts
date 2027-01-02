/**
 * The Agent's Definition: a Trace of what an AI agent did for a reply. Its lines
 * are those of a Trace, and what is here is only what they open.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The state of a call of a tool. */
export type AgentToolStateType =
    "input" | "approval" | "running" | "done" | "error" | "denied";
/** The name of a piece of an Agent that has classes of its own. */
export type AgentPartType = keyof typeof partClasses;

const agentClasses = {
    base: "flex w-full min-w-0 flex-col gap-0.5 text-sm",
};

const partClasses = {
    prose: "wrap-anywhere whitespace-pre-wrap",
    block: "flex flex-col gap-3",
    data: "flex flex-col gap-1",
    label: "text-xs font-medium text-muted-foreground",
    // Those of a CodeBlock, smaller to fit the lines around it.
    code: "max-h-60 *:data-[slot=code-block-pre]:text-xs/relaxed",
    codeDanger: "*:data-[slot=code-block-pre]:text-danger-dark",
    danger: "text-danger-dark",
    card: "my-1 flex flex-wrap items-center gap-2 rounded-xl border bg-background p-3",
    cardWords: "flex min-w-48 flex-1 flex-col wrap-anywhere",
    cardTitle: "font-semibold text-foreground",
    cardButtons: "ms-auto flex gap-2",
    badges: "flex flex-wrap gap-2",
    terminal: "rounded-xl border p-3 font-mono text-xs/relaxed text-foreground",
    output: "m-0 wrap-anywhere whitespace-pre-wrap",
    command: "font-mono text-xs",
    frame: "block font-mono text-xs/relaxed wrap-anywhere text-foreground",
    frameLink: "underline underline-offset-2 hover:text-foreground",
} as const;

const agentProps = {} as const;

/** The Agent: the lines of what an AI agent did for a reply, each an AgentLine. */
export const agentDefinition: ComponentDefinitionType<typeof agentProps> =
    /* @__PURE__ */ defineComponent({
        name: "Agent",
        description: "The thinking, tools, plans and results of an AI agent.",
        pattern: "static",
        parts: { root: { element: "ul", role: "list" } },
        children: ["AgentLine"],
        props: agentProps,
        classes: agentClasses,
    });

/**
 * Gives the classes of the list of an Agent.
 *
 * @example
 * agentClassName();
 * @see {@link agentPartClassName} Gives those of what is in it.
 */
export function agentClassName(): string {
    return classNameOf(agentClasses);
}

/**
 * Gives the classes of one of the pieces in an Agent.
 *
 * @example
 * agentPartClassName("code");
 * @see {@link agentClassName} Gives those of the list around them.
 */
export function agentPartClassName(part: AgentPartType): string {
    return partClasses[part];
}
