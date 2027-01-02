/**
 * The Parts of an Agent for a call of a tool: what it was given and gave back,
 * and the question whether it may run.
 */

import {
    isValidElement,
    useContext,
    useId,
    useImperativeHandle,
    useRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { Ban, CheckCheck, ShieldQuestion, Wrench } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import { Button } from "../../../elements/button/react/button.js";
import { CodeBlock } from "../../../elements/code-block/react/code-block.js";
import type { CodeBlockLanguageType } from "../../../elements/code-block/react/code-block-area.js";
import type { TraceStatusType } from "../../../elements/trace/core/trace-definition.js";
import {
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceTitle,
} from "../../../elements/trace/react/trace.js";
import { TraceItemModule } from "../../trace-module/react/trace-module.js";
import {
    agentPartClassName,
    type AgentToolStateType,
} from "../core/agent-definition.js";
import type { AgentLinePropsType } from "./agent.js";
import { AgentLabelsContext } from "./agent-labels.js";
import { withStatus } from "./with-status.js";

/** The Props of an `AgentTool`. */
export type AgentToolPropsType = AgentLinePropsType & {
    /** What the call does, such as "Read page.tsx". */
    readonly title: ReactNode;
    /**
     * Where the call is: `input` while the model still writes what to give it,
     * `approval` while it waits for the reader, `running`, `done`, `error` or
     * `denied`.
     *
     * @defaultValue `"done"`
     */
    readonly state?: AgentToolStateType | undefined;
    /** A few quiet words after the title. With none it is the state in words. */
    readonly description?: ReactNode;
    /** What it was given: an element, text, or data that is shown as JSON. */
    readonly input?: unknown;
    /** What it gave back: an element, text, or data that is shown as JSON. */
    readonly output?: unknown;
    /**
     * The language of the text in `input` and `output`, such as `tsx`, which
     * gives it colors.
     *
     * @defaultValue `"text"`
     */
    readonly language?: CodeBlockLanguageType | undefined;
    /** Why it failed. */
    readonly error?: string | undefined;
};

/** The Props of an `AgentConfirmation`: those of a `li`, and its question. */
export type AgentConfirmationPropsType = Omit<
    AgentLinePropsType,
    "open" | "defaultOpen" | "onOpenChange" | "children"
> & {
    /** What is asked, such as "Delete 3 files?". */
    readonly title: ReactNode;
    /** More about it, such as the names of the files. */
    readonly description?: ReactNode;
    /** The answer. While there is none the two buttons show. */
    readonly answer?: "approved" | "denied" | undefined;
    /**
     * Whether what is asked cannot be undone. The button to approve is red then.
     *
     * @defaultValue `false`
     */
    readonly danger?: boolean | undefined;
    /** Runs with whether the reader approves. */
    readonly onAnswer: (isApproved: boolean) => void;
};

/** The state of the line for each state of a tool. */
const statuses: Readonly<Record<AgentToolStateType, TraceStatusType>> = {
    input: "running",
    approval: "pending",
    running: "running",
    done: "done",
    error: "error",
    denied: "pending",
};

/**
 * Renders one call of a tool, and opens what it was given and gave back.
 *
 * @example
 * <AgentTool
 *     title="Searched for React 19"
 *     input={{ query: "React 19" }}
 *     output="3 results"
 * />
 * @example
 * <AgentTool title="Read page.tsx" output={code} language="tsx" />
 * @see {@link AgentConfirmation} Asks whether a tool may run.
 */
export function AgentTool({
    title,
    state = "done",
    description,
    input,
    output,
    language = "text",
    error,
    icon = <Wrench />,
    ...props
}: AgentToolPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const shown = isDrawn(description) ? description : labels.tool[state];
    const word =
        labels.tool[state] ??
        (state === "running" ? labels.status.running : undefined);
    const isEmpty =
        input === undefined && output === undefined && error === undefined;

    return (
        <TraceItemModule
            {...props}
            status={statuses[state]}
            icon={icon}
            title={withStatus(title, shown === word ? undefined : word)}
            description={shown}
            content={
                isEmpty ? undefined : (
                    <div className={agentPartClassName("block")}>
                        {input !== undefined && (
                            <Data
                                label={labels.input}
                                value={input}
                                language={language}
                            />
                        )}
                        {output !== undefined && (
                            <Data
                                label={labels.output}
                                value={output}
                                language={language}
                            />
                        )}
                        {error !== undefined && (
                            <div
                                className={cn(
                                    agentPartClassName("prose"),
                                    agentPartClassName("danger"),
                                )}
                            >
                                {error}
                            </div>
                        )}
                    </div>
                )
            }
        />
    );
}

/** Renders what a tool was given or gave back, under its name. */
function Data({
    label,
    value,
    language,
}: {
    /** What the value is. */
    readonly label: string;
    /** An element, text or data. */
    readonly value: unknown;
    /** The language of a text. */
    readonly language: CodeBlockLanguageType;
}): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const isText = typeof value === "string";

    return (
        <div className={agentPartClassName("data")}>
            <div className={agentPartClassName("label")}>{label}</div>
            {isValidElement(value) ? (
                value
            ) : (
                <CodeBlock
                    code={isText ? value : JSON.stringify(value, undefined, 2)}
                    language={isText ? language : "json"}
                    label={label}
                    controls="copy"
                    copyLabel={labels.copy}
                    copiedLabel={labels.copied}
                    defaultWrapped
                    className={agentPartClassName("code")}
                />
            )}
        </div>
    );
}

/**
 * Asks the reader for a yes or a no before something runs. With an `answer` it is
 * a line that says which it was.
 *
 * @example
 * <AgentConfirmation
 *     title="Delete 3 files?"
 *     danger
 *     answer={answer}
 *     onAnswer={(isApproved) => setAnswer(isApproved ? "approved" : "denied")}
 * />
 * @see {@link AgentTool} The call that runs after.
 */
export function AgentConfirmation({
    title,
    description,
    answer,
    danger = false,
    onAnswer,
    icon,
    ref,
    ...props
}: AgentConfirmationPropsType): ReactElement {
    const labels = useContext(AgentLabelsContext);
    const item = useRef<HTMLLIElement>(null);
    useImperativeHandle(ref, () => item.current as HTMLLIElement, []);
    const id = useId();
    /** Gives the answer. The buttons go away, so the focus moves to the item. */
    const reply = (isApproved: boolean): void => {
        item.current?.focus();
        onAnswer(isApproved);
    };

    return (
        <TraceItem
            status={answer === "approved" ? "done" : "pending"}
            tabIndex={-1}
            {...props}
            ref={item}
        >
            {answer === undefined ? (
                <div
                    role="group"
                    aria-labelledby={id}
                    className={agentPartClassName("card")}
                >
                    <TraceIcon>{icon ?? <ShieldQuestion />}</TraceIcon>
                    <div className={agentPartClassName("cardWords")}>
                        <div
                            id={id}
                            className={agentPartClassName("cardTitle")}
                        >
                            {title}
                        </div>
                        {description}
                    </div>
                    <div className={agentPartClassName("cardButtons")}>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                reply(false);
                            }}
                        >
                            {labels.deny}
                        </Button>
                        <Button
                            variant={danger ? "danger" : "primary"}
                            size="sm"
                            onClick={() => {
                                reply(true);
                            }}
                        >
                            {labels.approve}
                        </Button>
                    </div>
                </div>
            ) : (
                <TraceLine>
                    <TraceIcon>
                        {answer === "approved" ? <CheckCheck /> : <Ban />}
                    </TraceIcon>
                    <TraceTitle>{title}</TraceTitle>
                    <TraceDescription>{labels[answer]}</TraceDescription>
                </TraceLine>
            )}
        </TraceItem>
    );
}
