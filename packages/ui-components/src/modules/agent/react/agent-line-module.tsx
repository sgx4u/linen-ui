/**
 * One line of an Agent from text alone. An AgentLine Node in a Page document renders
 * through it.
 */

import { useContext, type ReactElement, type ReactNode } from "react";
import { wordsOr } from "linen-ui/react";
import type { TraceStatusType } from "../../../elements/trace/core/trace-definition.js";
import {
    agentLineProps,
    type AgentLineKindType,
} from "../core/agent-line-definition.js";
import {
    AgentPlan,
    AgentQueue,
    AgentReasoning,
    AgentSources,
    AgentSteps,
    AgentSubagent,
    AgentTask,
} from "./agent.js";
import { AgentLabelsContext } from "./agent-labels.js";
import { AgentStackTrace, AgentTerminal } from "./agent-output.js";
import { AgentTool } from "./agent-tool.js";

/** The Props of an `AgentLineModule`. */
export type AgentLineModulePropsType = {
    /**
     * What it tells about: a call of a `tool`, the `reasoning`, the `steps` that
     * were taken, a `plan`, a `queue`, a `task`, the `sources`, a `subagent`, a
     * `terminal` or a `stack-trace`.
     *
     * @defaultValue `"tool"`
     */
    readonly kind?: AgentLineKindType | undefined;
    /**
     * What was done. For a `terminal` it is the command. Without one the line has
     * words for its `kind`. A `queue` does not show it: it has a line for what
     * waits and one for what is done, each with its own words.
     */
    readonly title?: string | undefined;
    /**
     * How it went: `done`, `running` or `error`. A `plan` and a `queue` show it on
     * an item, the `reasoning` shows only that it runs, the `sources` do not show
     * it, and a `stack-trace` always failed.
     *
     * @defaultValue `"done"`
     */
    readonly status?: "done" | "running" | "error" | undefined;
    /** What a `tool` or a `subagent` was given. */
    readonly input?: string | undefined;
    /**
     * What a `tool`, a `subagent` or a `terminal` gave back, or the words of the
     * `reasoning`, the `plan` or the `stack-trace`.
     */
    readonly output?: string | undefined;
    /** What is to do, for the `steps`, a `plan` or a `queue`. */
    readonly items?: readonly string[] | undefined;
    /**
     * How many of the `items` are done, from the first. The next one has the
     * `status` of the line, unless that is `done`. Left out, all are done, or all
     * but the last when the `status` is not `done`.
     */
    readonly completed?: number | undefined;
    /** The addresses of the `sources`. */
    readonly urls?: readonly string[] | undefined;
    /** The lines that belong to a `task` or a `subagent`. */
    readonly children?: ReactNode;
};

/**
 * Renders one line of an Agent by its `kind`, from words alone. In code, use the
 * Part itself, which takes more.
 *
 * @example
 * <Agent>
 *     <AgentLineModule kind="reasoning" output="The user wants tests." />
 *     <AgentLineModule title="Read page.tsx" output="export default …" />
 *     <AgentLineModule kind="plan" items={["Write", "Test"]} completed={1} />
 * </Agent>
 * @see {@link AgentTool} One of the Parts.
 */
export function AgentLineModule({
    kind = agentLineProps.kind.default,
    title = "",
    status = agentLineProps.status.default,
    input,
    output,
    items = [],
    completed = status === "done" ? items.length : items.length - 1,
    urls = [],
    children,
}: AgentLineModulePropsType): ReactElement {
    const { untitled } = useContext(AgentLabelsContext);
    const running = status === "running";
    const failed = status === "error";
    /** Gives the state of the item at a place. */
    const statusAt = (place: number): TraceStatusType => {
        if (place < completed) return "done";
        if (place > completed || status === "done") return "pending";

        return status;
    };
    const lines = items.map((item, place) => ({
        title: item,
        status: statusAt(place),
    }));
    const heading = title === "" ? undefined : title;

    switch (kind) {
        case "reasoning":
            return (
                <AgentReasoning title={heading} running={running}>
                    {output}
                </AgentReasoning>
            );
        case "steps":
            return (
                <AgentSteps
                    title={heading}
                    items={lines}
                    running={running}
                    failed={failed}
                />
            );
        case "plan":
            return (
                <AgentPlan title={heading} description={output} items={lines} />
            );
        case "queue":
            return <AgentQueue items={lines} />;
        case "task":
            return (
                <AgentTask
                    title={wordsOr(title, untitled.task)}
                    running={running}
                    failed={failed}
                >
                    {children}
                </AgentTask>
            );
        case "sources":
            return (
                <AgentSources
                    title={heading}
                    sources={urls.map((url) => ({ url }))}
                />
            );
        case "subagent":
            return (
                <AgentSubagent
                    title={wordsOr(title, untitled.subagent)}
                    task={input}
                    result={output}
                    running={running}
                    failed={failed}
                >
                    {children}
                </AgentSubagent>
            );
        case "terminal":
            return (
                <AgentTerminal
                    command={wordsOr(title, untitled.terminal)}
                    output={output}
                    running={running}
                    failed={failed}
                />
            );
        case "stack-trace":
            return (
                <AgentStackTrace
                    title={output === undefined ? undefined : heading}
                    trace={output ?? title}
                />
            );
        case "tool":
            return (
                <AgentTool
                    title={wordsOr(title, untitled.tool)}
                    state={status}
                    input={input}
                    output={failed ? undefined : output}
                    error={failed ? output : undefined}
                />
            );
    }
}
