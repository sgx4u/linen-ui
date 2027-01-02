/**
 * The Agent and those of its Parts that are lines of a Trace: the reasoning,
 * steps, a plan, a queue, a task, sources and a subagent.
 */

import { useContext, type ReactElement, type ReactNode } from "react";
import {
    Bot,
    Brain,
    CheckCheck,
    Globe,
    Link2,
    ListChecks,
    ListTodo,
    Sparkles,
} from "lucide-react";
import { getUniqueItemsBy } from "@sgx4u/array";
import { cn } from "linen-ui";
import { isDrawn, wordsOr } from "linen-ui/react";
import { Badge } from "../../../elements/badge/react/badge.js";
import type { TraceStatusType } from "../../../elements/trace/core/trace-definition.js";
import {
    Trace,
    TraceIcon,
    TraceItem,
    TraceLink,
    TraceTitle,
    type TracePropsType,
} from "../../../elements/trace/react/trace.js";
import {
    TraceItemModule,
    type TraceItemModulePropsType,
    type TraceModuleItemType,
} from "../../trace-module/react/trace-module.js";
import {
    agentClassName,
    agentPartClassName,
} from "../core/agent-definition.js";
import { AgentLabelsContext, type AgentLabelsType } from "./agent-labels.js";
import { withStatus } from "./with-status.js";

/** The Props of an `Agent`: those of a `ul`, and its words. */
export type AgentPropsType = TracePropsType & {
    /**
     * The words the Parts say by themselves, for another language. What is left
     * out stays in English.
     */
    readonly labels?: Partial<AgentLabelsType> | undefined;
};

/**
 * The Props every line of an Agent has: `open`, `defaultOpen`, `onOpenChange`,
 * an `icon` of your own, and those of a `li`.
 */
export type AgentLinePropsType = Omit<
    TraceItemModulePropsType,
    keyof Omit<TraceModuleItemType, "icon" | "defaultOpen"> | "newTabLabel"
>;

/** The Props of an `AgentReasoning`. */
export type AgentReasoningPropsType = AgentLinePropsType & {
    /**
     * Whether the model thinks now. The line is open while it does.
     *
     * @defaultValue `false`
     */
    readonly running?: boolean | undefined;
    /** What it thought about. With none it is that it thinks, or thought. */
    readonly title?: ReactNode;
    /** How long it thought, in milliseconds. */
    readonly duration?: number | undefined;
    /** The thoughts. With none the line opens nothing. */
    readonly children?: ReactNode;
};

/** The Props of an `AgentSteps`. */
export type AgentStepsPropsType = AgentLinePropsType & {
    /** The steps, in order. */
    readonly items: readonly TraceModuleItemType[];
    /**
     * What the steps did together. With none it is how many there are, or that
     * the agent works while they run.
     */
    readonly title?: ReactNode;
    /**
     * Whether they run now, also before the first one is known. The line is open
     * while they do.
     *
     * @defaultValue Whether one of the `items` runs.
     */
    readonly running?: boolean | undefined;
    /**
     * Whether they failed.
     *
     * @defaultValue Whether one of the `items` failed.
     */
    readonly failed?: boolean | undefined;
};

/** The Props of an `AgentPlan`. */
export type AgentPlanPropsType = Omit<AgentLinePropsType, "defaultOpen"> & {
    /**
     * Whether one that is not controlled starts open.
     *
     * @defaultValue `true`
     */
    readonly defaultOpen?: boolean | undefined;
    /** The steps, in order. */
    readonly items: readonly TraceModuleItemType[];
    /** The name of the plan. With none it is "Plan". */
    readonly title?: ReactNode;
    /** What the plan is for, above its steps. */
    readonly description?: ReactNode;
};

/**
 * The Props of an `AgentQueue`. Those of a line go to the line of what waits, or
 * to that of what is done when nothing waits. The `icon` is only for what waits.
 */
export type AgentQueuePropsType = Omit<AgentLinePropsType, "defaultOpen"> & {
    /**
     * Whether one that is not controlled starts open.
     *
     * @defaultValue `true`, and `false` when nothing waits
     */
    readonly defaultOpen?: boolean | undefined;
    /** What is to do and what is done, by the `status` of each. */
    readonly items: readonly TraceModuleItemType[];
};

/** The Props of an `AgentTask`. */
export type AgentTaskPropsType = AgentLinePropsType & {
    /** What the task is. */
    readonly title: ReactNode;
    /** A few quiet words after the title. */
    readonly description?: ReactNode;
    /**
     * Whether it runs now. The line is open while it does.
     *
     * @defaultValue `false`
     */
    readonly running?: boolean | undefined;
    /**
     * Whether it failed.
     *
     * @defaultValue `false`
     */
    readonly failed?: boolean | undefined;
    /** The Parts of an Agent that belong to it. */
    readonly children?: ReactNode;
};

/** One page an agent used. */
export type AgentSourceType = {
    /** The address of the page. */
    readonly url: string;
    /** The name of the page. With none it is the name of the site. */
    readonly title?: string | undefined;
};

/** The Props of an `AgentSources`. */
export type AgentSourcesPropsType = AgentLinePropsType & {
    /** The pages. One with the `url` of an earlier one is left out. */
    readonly sources: readonly AgentSourceType[];
    /** What the pages were for. With none it is how many there are. */
    readonly title?: ReactNode;
};

/** The Props of an `AgentSubagent`. */
export type AgentSubagentPropsType = AgentTaskPropsType & {
    /** What it was asked to do, in full. */
    readonly task?: ReactNode;
    /** The model it ran on. */
    readonly model?: string | undefined;
    /** How many tools it used. */
    readonly toolCount?: number | undefined;
    /** How long it took, in milliseconds. */
    readonly duration?: number | undefined;
    /** What it gave back, or why it failed. */
    readonly result?: ReactNode;
};

/**
 * Renders what an AI agent did for a reply, one line for each thing. Put in it
 * the Parts the reply needs, in the order things happened.
 *
 * @example
 * <Agent>
 *     <AgentReasoning duration={4000}>The user wants tests.</AgentReasoning>
 *     <AgentTool title="Read page.tsx" output="export default …" />
 *     <AgentTerminal command="pnpm test" output="12 passed" />
 * </Agent>
 * @see {@link Trace} The list it is, for lines of your own.
 */
export function Agent({
    labels,
    className,
    ...props
}: AgentPropsType): ReactElement {
    const outer = useContext(AgentLabelsContext);

    return (
        <AgentLabelsContext value={{ ...outer, ...labels }}>
            <Trace
                data-slot="agent"
                {...props}
                className={cn(agentClassName(), className)}
            />
        </AgentLabelsContext>
    );
}

/**
 * Renders what the model thinks. It is open while the model does, and closes
 * after, until the reader opens or closes it.
 *
 * @example
 * <AgentReasoning running>I should read the file first.</AgentReasoning>
 * @see {@link Agent}
 */
export function AgentReasoning({
    running = false,
    title,
    duration,
    icon = <Brain />,
    children,
    ...props
}: AgentReasoningPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);

    return (
        <TraceItemModule
            openWhileRunning
            {...props}
            status={running ? "running" : "done"}
            icon={icon}
            title={withStatus(
                isDrawn(title)
                    ? title
                    : running
                      ? labels.thinking
                      : labels.thought,
                running && isDrawn(title) ? labels.status.running : undefined,
            )}
            description={
                duration === undefined ? undefined : labels.duration(duration)
            }
            content={
                isDrawn(children) && (
                    <div className={agentPartClassName("prose")}>
                        {children}
                    </div>
                )
            }
        />
    );
}

/**
 * Renders a line that sums up the steps of a chain of thought and opens them.
 * While a step runs it is open.
 *
 * @example
 * <AgentSteps
 *     title="Researched the API"
 *     items={[{ title: "Read the docs" }, { title: "Searched for examples" }]}
 * />
 * @see {@link AgentPlan} Steps that are known before they start.
 */
export function AgentSteps({
    items,
    title,
    running = items.some((item) => item.status === "running"),
    failed = items.some((item) => item.status === "error"),
    icon = <Sparkles />,
    ...props
}: AgentStepsPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const status = running ? "running" : failed ? "error" : "done";

    return (
        <TraceItemModule
            openWhileRunning
            newTabLabel={labels.newTab}
            {...props}
            status={status}
            icon={icon}
            title={withStatus(
                isDrawn(title) ? title : labels.steps(items.length, running),
                // The words for steps that run say that they do.
                running && !isDrawn(title)
                    ? undefined
                    : statusWord(status, labels),
            )}
            items={withStatusWords(items, labels)}
        />
    );
}

/**
 * Renders the steps an agent means to take, and how many are done. It starts
 * open.
 *
 * @example
 * <AgentPlan
 *     title="Add dark mode"
 *     items={[
 *         { title: "Add the tokens" },
 *         { title: "Restyle the page", status: "running" },
 *         { title: "Test it", status: "pending" },
 *     ]}
 * />
 * @see {@link AgentSteps} What was done, when the steps were not known.
 */
export function AgentPlan({
    items,
    title,
    description,
    defaultOpen = true,
    icon = <ListChecks />,
    ...props
}: AgentPlanPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);

    return (
        <TraceItemModule
            newTabLabel={labels.newTab}
            {...props}
            defaultOpen={defaultOpen}
            icon={icon}
            title={isDrawn(title) ? title : labels.plan}
            description={labels.progress(
                items.filter(isDone).length,
                items.length,
            )}
            content={
                isDrawn(description) && (
                    <div className={agentPartClassName("prose")}>
                        {description}
                    </div>
                )
            }
            items={withStatusWords(items, labels)}
        />
    );
}

/**
 * Renders what waits for the agent and what it has done, each in a line that
 * opens. What waits starts open, and a group with nothing in it is not drawn.
 *
 * @example
 * <AgentQueue
 *     items={[
 *         { title: "Fix the header" },
 *         { title: "Update the docs", status: "pending" },
 *     ]}
 * />
 * @see {@link AgentPlan} The steps of one piece of work.
 */
export function AgentQueue({
    items,
    defaultOpen,
    icon,
    ...props
}: AgentQueuePropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const spoken = withStatusWords(items, labels);
    const todo: ReactElement[] = [];
    const done: ReactElement[] = [];
    for (const [place, item] of items.entries()) {
        const isItemDone = isDone(item);
        (isItemDone ? done : todo).push(
            <TraceItemModule
                // Its place in all the items, so a line stays open or closed when
                // one before it moves to the other group.
                key={place}
                newTabLabel={labels.newTab}
                {...spoken[place]}
                // The title of the group says that it is done.
                title={isItemDone ? item.title : spoken[place]?.title}
            />,
        );
    }

    return (
        <>
            {todo.length > 0 && (
                <TraceItemModule
                    {...props}
                    defaultOpen={defaultOpen ?? true}
                    icon={icon ?? <ListTodo />}
                    title={labels.queue.todo(todo.length)}
                    content={<Trace>{todo}</Trace>}
                />
            )}
            {done.length > 0 && (
                <TraceItemModule
                    {...(todo.length === 0 && { ...props, defaultOpen })}
                    icon={<CheckCheck />}
                    title={labels.queue.completed(done.length)}
                    content={<Trace>{done}</Trace>}
                />
            )}
        </>
    );
}

/**
 * Renders a piece of work, and the Parts that belong to it under it. It is open
 * while it runs.
 *
 * @example
 * <AgentTask title="Update the header" running>
 *     <AgentTool title="Read header.tsx" />
 * </AgentTask>
 * @see {@link AgentSubagent} Work another agent did.
 */
export function AgentTask({
    title,
    description,
    running = false,
    failed = false,
    icon,
    children,
    ...props
}: AgentTaskPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const status = running ? "running" : failed ? "error" : "done";

    return (
        <TraceItemModule
            openWhileRunning
            {...props}
            status={status}
            icon={icon}
            title={withStatus(title, statusWord(status, labels))}
            description={description}
            content={isDrawn(children) && <Trace>{children}</Trace>}
        />
    );
}

/**
 * Renders how many pages the agent used, and opens a link to each.
 *
 * @example
 * <AgentSources sources={[{ url: "https://react.dev", title: "React" }]} />
 * @see {@link Agent}
 */
export function AgentSources({
    sources,
    title,
    icon = <Globe />,
    ...props
}: AgentSourcesPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const pages = getUniqueItemsBy({ array: [...sources], by: "url" });

    return (
        <TraceItemModule
            {...props}
            icon={icon}
            title={isDrawn(title) ? title : labels.sources(pages.length)}
            content={
                pages.length > 0 && (
                    <Trace>
                        {pages.map(({ url, title: name }) => (
                            <TraceItem key={url}>
                                <TraceLink
                                    href={url}
                                    target="_blank"
                                    newTabLabel={labels.newTab}
                                >
                                    <TraceIcon>
                                        <Link2 />
                                    </TraceIcon>
                                    <TraceTitle>
                                        {/* An address such as `/docs` starts
                                            with its slash, also on a page read
                                            right to left. */}
                                        <bdi>{wordsOr(name, siteOf(url))}</bdi>
                                    </TraceTitle>
                                </TraceLink>
                            </TraceItem>
                        ))}
                    </Trace>
                )
            }
        />
    );
}

/**
 * Renders what another agent was asked, what it did and what it gave back. It is
 * open while it runs.
 *
 * @example
 * <AgentSubagent
 *     title="Reviewed the change"
 *     task="Look for bugs in the login form."
 *     model="Sonnet"
 *     duration={42000}
 *     result="No bugs found."
 * />
 * @see {@link AgentTask} Work of this agent.
 */
export function AgentSubagent({
    title,
    description,
    task,
    model,
    toolCount,
    duration,
    result,
    running = false,
    failed = false,
    icon = <Bot />,
    children,
    ...props
}: AgentSubagentPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const facts = [
        model,
        toolCount === undefined ? undefined : labels.toolCount(toolCount),
    ].filter((fact) => fact !== undefined);
    const hasTask = isDrawn(task);
    const hasSteps = isDrawn(children);
    const hasResult = isDrawn(result);
    const status = running ? "running" : failed ? "error" : "done";

    return (
        <TraceItemModule
            openWhileRunning
            {...props}
            status={status}
            icon={icon}
            title={withStatus(title, statusWord(status, labels))}
            description={
                isDrawn(description) || duration === undefined
                    ? description
                    : labels.duration(duration)
            }
            content={
                (facts.length > 0 || hasTask || hasSteps || hasResult) && (
                    <div className={agentPartClassName("block")}>
                        {facts.length > 0 && (
                            <div className={agentPartClassName("badges")}>
                                {facts.map((fact) => (
                                    <Badge key={fact} variant="muted" size="sm">
                                        {fact}
                                    </Badge>
                                ))}
                            </div>
                        )}
                        {hasTask && (
                            <AgentWords label={labels.task}>{task}</AgentWords>
                        )}
                        {hasSteps && <Trace>{children}</Trace>}
                        {hasResult && (
                            <AgentWords label={labels.output} isDanger={failed}>
                                {result}
                            </AgentWords>
                        )}
                    </div>
                )
            }
        />
    );
}

/** Renders words of a subagent under a small name. */
function AgentWords({
    label,
    isDanger = false,
    children,
}: {
    /** What the words are. */
    readonly label: string;
    /** Whether they say why it failed. */
    readonly isDanger?: boolean;
    /** The words. */
    readonly children: ReactNode;
}): ReactElement {
    return (
        <div>
            <div className={agentPartClassName("label")}>{label}</div>
            <div
                className={cn(
                    agentPartClassName("prose"),
                    isDanger && agentPartClassName("danger"),
                )}
            >
                {children}
            </div>
        </div>
    );
}

/** True for a step that is done, which one without a status is. */
function isDone({ status = "done" }: TraceModuleItemType): boolean {
    return status === "done";
}

/** The word for the status of a line. One that is done needs none. */
function statusWord(
    status: TraceStatusType,
    labels: AgentLabelsType,
): string | undefined {
    return status === "done" ? undefined : labels.status[status];
}

/**
 * Adds the state of each item, and of those inside it, to its title for a screen
 * reader. The title of a step does not say it, and the icon is only seen.
 */
function withStatusWords(
    items: readonly TraceModuleItemType[],
    labels: AgentLabelsType,
): readonly TraceModuleItemType[] {
    return items.map((item) => ({
        ...item,
        title: withStatus(item.title, labels.status[item.status ?? "done"]),
        items: item.items && withStatusWords(item.items, labels),
    }));
}

/** The name of the site of a URL, or the URL when it has none. */
function siteOf(url: string): string {
    if (!URL.canParse(url)) return url;

    // An address such as `mailto:` has an empty one.
    return new URL(url).hostname.replace(/^www\./, "") || url;
}
