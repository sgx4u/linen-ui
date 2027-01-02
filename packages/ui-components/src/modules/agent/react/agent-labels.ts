/**
 * The words an Agent says by itself, in English, and the context that gives them
 * to its Parts in another language.
 */

import { createContext } from "react";
import { formatDurationCompact } from "@sgx4u/date-time";
import type { TraceStatusType } from "../../../elements/trace/core/trace-definition.js";
import type { AgentToolStateType } from "../core/agent-definition.js";

/** The words of an Agent. */
export type AgentLabelsType = {
    /** The title of the reasoning while the model thinks. */
    readonly thinking: string;
    /** The title of the reasoning after. */
    readonly thought: string;
    /** The title of steps, while they run and after. */
    readonly steps: (count: number, isRunning: boolean) => string;
    /** The title of a plan. */
    readonly plan: string;
    /** How far a plan is. */
    readonly progress: (done: number, total: number) => string;
    /** The titles of the two groups of a queue. */
    readonly queue: Readonly<
        Record<"todo" | "completed", (count: number) => string>
    >;
    /** The title of the sources. */
    readonly sources: (count: number) => string;
    /** Says that a source, or a step with an `href`, opens in a new tab. */
    readonly newTab: string;
    /** What a state of a tool adds after its title. */
    readonly tool: Readonly<Record<AgentToolStateType, string | undefined>>;
    /** Names what a tool was given. */
    readonly input: string;
    /** Names what a tool, a command or an agent gave back. */
    readonly output: string;
    /** The button that copies a text, and what it says after. */
    readonly copy: string;
    readonly copied: string;
    /** The buttons of a question, and the answers. */
    readonly approve: string;
    readonly deny: string;
    readonly approved: string;
    readonly denied: string;
    /** Names the task a subagent was given. */
    readonly task: string;
    /** How many tools a subagent used. */
    readonly toolCount: (count: number) => string;
    /** Names the button that goes to the end of the output of a command. */
    readonly scrollToEnd: string;
    /** What a command ended with. */
    readonly exitCode: (code: number) => string;
    /** The title of a stack trace that has no message. */
    readonly stackTrace: string;
    /** The title of the frames of packages in a stack trace. */
    readonly libraryFrames: (count: number) => string;
    /** The title of tests while they run. */
    readonly runningTests: string;
    /** Says that there is no test. */
    readonly noTests: string;
    /** The number of tests of one result. */
    readonly tests: Readonly<
        Record<"passed" | "failed" | "skipped", (count: number) => string>
    >;
    /** The title of an `AgentLineModule` that has none, by its `kind`. */
    readonly untitled: Readonly<
        Record<"tool" | "task" | "subagent" | "terminal", string>
    >;
    /**
     * What a screen reader hears after a step or a test, and after a line that
     * runs or failed and does not say so in words that show.
     */
    readonly status: Readonly<Record<TraceStatusType | "skipped", string>>;
    /** Writes a duration in milliseconds. */
    readonly duration: (milliseconds: number) => string;
};

/** The words in English. */
export const englishAgentLabels: AgentLabelsType = {
    thinking: "Thinking",
    thought: "Thought",
    steps: (count, isRunning) =>
        isRunning ? "Working" : `Worked in ${plural(count, "step")}`,
    plan: "Plan",
    progress: (done, total) => `${String(done)} of ${String(total)} done`,
    queue: {
        todo: (count) => `${String(count)} to do`,
        completed: (count) => `${String(count)} completed`,
    },
    sources: (count) => `Used ${plural(count, "source")}`,
    newTab: "(opens in a new tab)",
    tool: {
        input: "Preparing",
        approval: "Waiting for approval",
        running: undefined,
        done: undefined,
        error: "Failed",
        denied: "Denied",
    },
    input: "Input",
    output: "Output",
    copy: "Copy",
    copied: "Copied",
    approve: "Approve",
    deny: "Deny",
    approved: "Approved",
    denied: "Denied",
    task: "Task",
    toolCount: (count) => plural(count, "tool call"),
    scrollToEnd: "Scroll to the end",
    exitCode: (code) => `exit code ${String(code)}`,
    stackTrace: "Stack trace",
    libraryFrames: (count) => `${plural(count, "frame")} of packages`,
    runningTests: "Running tests",
    noTests: "No tests",
    tests: {
        passed: (count) => `${String(count)} passed`,
        failed: (count) => `${String(count)} failed`,
        skipped: (count) => `${String(count)} skipped`,
    },
    untitled: {
        tool: "Used a tool",
        task: "Task",
        subagent: "Subagent",
        terminal: "Command",
    },
    status: {
        done: "done",
        running: "running",
        error: "failed",
        pending: "pending",
        skipped: "skipped",
    },
    // Whole seconds, or milliseconds below one.
    duration: (milliseconds) =>
        Math.round(milliseconds) < 1000
            ? `${String(Math.round(milliseconds))}ms`
            : (formatDurationCompact(
                  Math.round(milliseconds / 1000) * 1000,
              ) as string),
};

/** The words for the Parts inside an Agent. */
export const AgentLabelsContext: React.Context<AgentLabelsType> =
    createContext(englishAgentLabels);

/** Writes a number and its noun, with an `s` for more than one. */
function plural(count: number, noun: string): string {
    return `${String(count)} ${noun}${count === 1 ? "" : "s"}`;
}
