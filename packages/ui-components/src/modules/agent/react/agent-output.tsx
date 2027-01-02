/**
 * The Parts of an Agent for what a program wrote: the output of a command, a
 * stack trace and the results of tests.
 */

import {
    useContext,
    type CSSProperties,
    type ReactElement,
    type ReactNode,
} from "react";
import { Bug, FlaskConical, Package, Terminal } from "lucide-react";
import { splitByAnsiStyles } from "@sgx4u/string";
import { cn } from "linen-ui";
import { isDrawn, safeUrl } from "linen-ui/react";
import { AutoScroller } from "../../../elements/auto-scroller/react/auto-scroller.js";
import { CodeBlock } from "../../../elements/code-block/react/code-block.js";
import type { TraceStatusType } from "../../../elements/trace/core/trace-definition.js";
import { Trace } from "../../../elements/trace/react/trace.js";
import { TraceItemModule } from "../../trace-module/react/trace-module.js";
import { agentPartClassName } from "../core/agent-definition.js";
import { parseStackTrace, type StackFrameType } from "../core/stack-trace.js";
import type { AgentLinePropsType } from "./agent.js";
import { AgentLabelsContext, type AgentLabelsType } from "./agent-labels.js";
import { withStatus } from "./with-status.js";

/** The Props of an `AgentTerminal`. */
export type AgentTerminalPropsType = AgentLinePropsType & {
    /** The command. */
    readonly command: string;
    /** What it wrote until now, with its ANSI colors. */
    readonly output?: string | undefined;
    /**
     * Whether it runs now. The line is open while it does, and stays at the end
     * of the output.
     *
     * @defaultValue `false`
     */
    readonly running?: boolean | undefined;
    /** What it ended with. Any other than 0 is a failure. */
    readonly exitCode?: number | undefined;
    /**
     * Whether it failed.
     *
     * @defaultValue Whether `exitCode` is another number than 0.
     */
    readonly failed?: boolean | undefined;
    /**
     * The most height of the output, in pixels, before it scrolls.
     *
     * @defaultValue `240`
     */
    readonly height?: number | undefined;
};

/** The Props of an `AgentStackTrace`. */
export type AgentStackTracePropsType = AgentLinePropsType & {
    /** The stack trace, as the program wrote it. */
    readonly trace: string;
    /**
     * What went wrong, in place of the first line of the message, which then
     * starts what the line opens.
     */
    readonly title?: ReactNode;
    /**
     * Gives the address of a frame, such as one that opens the file in an
     * editor. A frame it gives `undefined` for is no link. A frame of a package
     * is never one, and it is not asked for it.
     */
    readonly frameHref?:
        ((frame: StackFrameType) => string | undefined) | undefined;
};

/** The result of one test. */
export type AgentTestType = {
    /** The name of the test. */
    readonly title: string;
    /** How it went. */
    readonly status: "passed" | "failed" | "skipped" | "running";
    /** How long it took, in milliseconds. */
    readonly duration?: number | undefined;
    /** Why it failed. */
    readonly error?: string | undefined;
};

/** The tests of one file or group. */
export type AgentTestSuiteType = {
    /** The name of the file or the group. */
    readonly title: string;
    /** Its tests. */
    readonly tests: readonly AgentTestType[];
};

/** The Props of an `AgentTestResults`. */
export type AgentTestResultsPropsType = Omit<
    AgentLinePropsType,
    "defaultOpen"
> & {
    /**
     * Whether one that is not controlled starts open.
     *
     * @defaultValue Whether a test failed.
     */
    readonly defaultOpen?: boolean | undefined;
    /** The tests, in their files. */
    readonly suites: readonly AgentTestSuiteType[];
    /**
     * What was tested. With none it is how many passed and failed, or that there
     * are no tests.
     */
    readonly title?: ReactNode;
};

/** The state of the line for each result of a test. */
const testStatuses: Readonly<Record<AgentTestType["status"], TraceStatusType>> =
    {
        passed: "done",
        failed: "error",
        skipped: "pending",
        running: "running",
    };

/** The results, in the order they are counted. */
const results = ["failed", "passed", "skipped"] as const;

/** The colors of the theme for those a program can name. */
const themeColors: Readonly<Record<string, string>> = {
    red: "var(--color-danger-dark)",
    green: "var(--color-success-dark)",
    yellow: "var(--color-warn-dark)",
    blue: "var(--color-primary)",
    magenta: "var(--color-secondary-dark)",
    cyan: "var(--color-primary)",
    black: "var(--color-foreground)",
    white: "var(--color-foreground)",
};

/**
 * Renders a command, and opens what it wrote. While it runs it is open and
 * follows the end of the output.
 *
 * @example
 * <AgentTerminal command="pnpm test" output="12 passed" exitCode={0} />
 * @see {@link AgentTestResults} The tests one by one.
 */
export function AgentTerminal({
    command,
    output,
    running = false,
    exitCode,
    failed = exitCode !== undefined && exitCode !== 0,
    height = 240,
    icon = <Terminal />,
    ...props
}: AgentTerminalPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const status = running ? "running" : failed ? "error" : "done";
    // The code that a command ended with already says that it failed.
    const needsWord = running || (failed && !exitCode);

    return (
        <TraceItemModule
            openWhileRunning
            {...props}
            status={status}
            icon={icon}
            title={withStatus(
                <code
                    data-slot="agent-terminal-command"
                    dir="ltr"
                    className={agentPartClassName("command")}
                >
                    {command}
                </code>,
                needsWord ? labels.status[status] : undefined,
            )}
            description={exitCode ? labels.exitCode(exitCode) : undefined}
            content={
                output === undefined || output === "" ? undefined : (
                    <AutoScroller
                        dir="ltr"
                        label={labels.output}
                        buttonLabel={labels.scrollToEnd}
                        height={height}
                        className={agentPartClassName("terminal")}
                    >
                        <pre
                            data-slot="agent-terminal-output"
                            className={agentPartClassName("output")}
                        >
                            {splitByAnsiStyles(output).map((part, index) => (
                                <span key={index} style={styleOf(part)}>
                                    {part.text}
                                </span>
                            ))}
                        </pre>
                    </AutoScroller>
                )
            }
        />
    );
}

/** Gives the CSS of a run of the output of a command. */
function styleOf(
    part: ReturnType<typeof splitByAnsiStyles>[number],
): CSSProperties {
    const { foreground } = part;
    const color =
        foreground === undefined
            ? undefined
            : (themeColors[
                  foreground.replace(/^bright-?/i, "").toLowerCase()
              ] ?? foreground);

    return {
        color,
        fontWeight: part.isBold ? 600 : undefined,
        fontStyle: part.isItalic ? "italic" : undefined,
        opacity: part.isDim ? 0.7 : undefined,
        textDecoration:
            part.isUnderlined || part.isStruckThrough
                ? `${part.isUnderlined ? "underline " : ""}${part.isStruckThrough ? "line-through" : ""}`
                : undefined,
    };
}

/**
 * Renders an error, and opens the calls that led to it. Calls inside packages are
 * together in a line of their own, so those of the app stand out.
 *
 * @example
 * <AgentStackTrace
 *     trace={`${error}\n${error.stack}`}
 *     frameHref={({ file, line }) => `vscode://file/${file}:${line}`}
 * />
 * @see {@link AgentTerminal} All the output of a command.
 */
export function AgentStackTrace({
    trace,
    title,
    frameHref,
    icon = <Bug />,
    ...props
}: AgentStackTracePropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const { message, frames } = parseStackTrace(trace);
    const [first = "", ...rest] = message.split("\n");
    const more = isDrawn(title) ? message : rest.join("\n");

    return (
        <TraceItemModule
            {...props}
            status="error"
            icon={icon}
            title={withStatus(
                isDrawn(title) ? title : first || labels.stackTrace,
                // The message of an error says by itself that it is one.
                isDrawn(title) ? labels.status.error : undefined,
            )}
            content={
                (more !== "" || frames.length > 0) && (
                    <>
                        {more !== "" && (
                            <div className={agentPartClassName("prose")}>
                                {more}
                            </div>
                        )}
                        {frames.length > 0 && (
                            <Trace>
                                {groupFrames(frames).map((group, index) =>
                                    group.isLibrary ? (
                                        <TraceItemModule
                                            key={index}
                                            icon={<Package />}
                                            title={labels.libraryFrames(
                                                group.frames.length,
                                            )}
                                            content={
                                                <Frames
                                                    frames={group.frames}
                                                    frameHref={undefined}
                                                />
                                            }
                                        />
                                    ) : (
                                        <li
                                            key={index}
                                            data-slot="agent-stack-frames"
                                        >
                                            <Frames
                                                frames={group.frames}
                                                frameHref={frameHref}
                                            />
                                        </li>
                                    ),
                                )}
                            </Trace>
                        )}
                    </>
                )
            }
        />
    );
}

/** Puts the frames next to each other that are of packages, or not, together. */
function groupFrames(
    frames: readonly StackFrameType[],
): { isLibrary: boolean; frames: StackFrameType[] }[] {
    const groups: { isLibrary: boolean; frames: StackFrameType[] }[] = [];
    for (const frame of frames) {
        const last = groups.at(-1);
        if (last?.isLibrary === frame.isLibrary) last.frames.push(frame);
        else groups.push({ isLibrary: frame.isLibrary, frames: [frame] });
    }

    return groups;
}

/** Renders frames, each on a line of its own that can wrap. */
function Frames({
    frames,
    frameHref,
}: {
    /** The frames, in order. */
    readonly frames: readonly StackFrameType[];
    /** Gives the address of a frame. */
    readonly frameHref: AgentStackTracePropsType["frameHref"];
}): ReactElement[] {
    return frames.map((frame, index) => {
        const { name, file, line, column } = frame;
        const place = [file, line, column]
            .filter((part) => part !== undefined)
            .join(":");
        const href = safeUrl(frameHref?.(frame), "frameHref");

        return (
            <span key={index} dir="ltr" className={agentPartClassName("frame")}>
                {name !== undefined && `${name} `}
                {href === undefined ? (
                    <span className={agentPartClassName("label")}>{place}</span>
                ) : (
                    <a
                        data-slot="agent-stack-frame-link"
                        href={href}
                        className={agentPartClassName("frameLink")}
                    >
                        {place}
                    </a>
                )}
            </span>
        );
    });
}

/**
 * Renders how many tests passed and failed, and opens them by their file. A file
 * with a test that failed is open.
 *
 * @example
 * <AgentTestResults
 *     suites={[
 *         {
 *             title: "cart.test.ts",
 *             tests: [{ title: "adds an item", status: "passed", duration: 4 }],
 *         },
 *     ]}
 * />
 * @see {@link AgentTerminal} The output of the command that ran them.
 */
export function AgentTestResults({
    suites,
    title,
    defaultOpen,
    icon = <FlaskConical />,
    ...props
}: AgentTestResultsPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const all = suites.flatMap((suite) => suite.tests);
    const status = statusOfTests(all);
    const counts = countTests(all, labels);
    const isRunning = status === "running";
    const heading = isDrawn(title)
        ? title
        : isRunning
          ? labels.runningTests
          : counts;

    return (
        <TraceItemModule
            openWhileRunning
            {...props}
            defaultOpen={defaultOpen ?? status === "error"}
            status={status}
            icon={icon}
            title={withStatus(
                heading,
                isRunning && isDrawn(title) ? labels.status.running : undefined,
            )}
            description={heading === counts ? undefined : counts}
            items={suites.map((suite) => ({
                title: withStatus(
                    suite.title,
                    statusOfTests(suite.tests) === "running"
                        ? labels.status.running
                        : undefined,
                ),
                status: statusOfTests(suite.tests),
                description: countTests(suite.tests, labels),
                defaultOpen: suite.tests.some(
                    (test) => test.status === "failed",
                ),
                items: suite.tests.map((test) => ({
                    title: withStatus(
                        test.title,
                        labels.status[
                            test.status === "skipped"
                                ? "skipped"
                                : testStatuses[test.status]
                        ],
                    ),
                    status: testStatuses[test.status],
                    description:
                        test.duration === undefined
                            ? undefined
                            : labels.duration(test.duration),
                    defaultOpen: true,
                    content:
                        test.error === undefined ? undefined : (
                            <CodeBlock
                                code={test.error}
                                language="text"
                                label={labels.output}
                                controls="copy"
                                copyLabel={labels.copy}
                                copiedLabel={labels.copied}
                                defaultWrapped
                                className={cn(
                                    agentPartClassName("code"),
                                    agentPartClassName("codeDanger"),
                                )}
                            />
                        ),
                })),
            }))}
        />
    );
}

/** Says how many tests have each result that has any, or that there are none. */
function countTests(
    tests: readonly AgentTestType[],
    labels: AgentLabelsType,
): string {
    if (tests.length === 0) return labels.noTests;

    return results
        .map((result) => ({
            result,
            count: tests.filter((test) => test.status === result).length,
        }))
        .filter(({ count }) => count > 0)
        .map(({ result, count }) => labels.tests[result](count))
        .join(", ");
}

/** The state of tests together: running, then failed, then done, if any. */
function statusOfTests(tests: readonly AgentTestType[]): TraceStatusType {
    if (tests.length === 0) return "pending";

    return (
        (["running", "error"] as const).find((status) =>
            tests.some((test) => testStatuses[test.status] === status),
        ) ?? "done"
    );
}
