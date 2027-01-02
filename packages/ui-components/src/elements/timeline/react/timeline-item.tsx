/**
 * The Parts of the styled TimelineItem: one step of a Timeline with its marker, the
 * line to the next one and its content.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { LoaderCircle, X } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    timelineConnectorClassName,
    timelineContentClassName,
    timelineItemClassName,
    timelineItemProps,
    timelineStepClassName,
    type TimelineItemStatusType,
} from "../core/timeline-item-definition.js";
import { TimelineContext } from "./timeline.js";
import { Icon } from "../../icon/react/icon.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a `TimelineItem`, and every other one of an `li`. */
export type TimelineItemPropsType = Omit<
    ComponentPropsWithRef<"li">,
    "aria-current"
> & {
    /**
     * Where the step stands: `pending`, `active`, `completed` or `failed`.
     *
     * @defaultValue `"pending"`
     */
    readonly status?: TimelineItemStatusType | undefined;
    /**
     * What a screen reader hears in the marker for the status.
     *
     * @defaultValue `"Completed"` or `"Failed"`, and nothing for the others
     */
    readonly statusLabel?: string | undefined;
};

/**
 * The Props of a `TimelineStep`: those of a `span`. The children are what the
 * marker shows in place of its own dot, number or mark.
 */
export type TimelineStepPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `TimelineConnector`: those of a `span`. */
export type TimelineConnectorPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `TimelineContent`: those of a `div`. */
export type TimelineContentPropsType = ComponentPropsWithRef<"div">;

/** The word of a status for a screen reader. */
const words: Partial<Record<TimelineItemStatusType, string>> = {
    completed: "Completed",
    failed: "Failed",
};

/** What the marker of a `content` Timeline shows. A pending one is numbered. */
const marks: Record<TimelineItemStatusType, ReactNode> = {
    pending: <span className="before:content-[counter(timeline-step)]" />,
    active: (
        <LoaderCircle className="size-4 max-h-full max-w-full animate-spin motion-reduce:animate-none" />
    ),
    completed: (
        <Icon name="check" size="sm" className="max-h-full max-w-full" />
    ),
    failed: <X className="size-4 max-h-full max-w-full" />,
};

/** What a TimelineItem shares with its marker. */
const TimelineItemContext = createContext<{
    /** Where the step stands. */
    readonly status: TimelineItemStatusType;
    /** The word of the status, or `undefined` for none. */
    readonly word: string | undefined;
} | null>(null);

/**
 * Holds one step of a Timeline in an `li` element: its marker, the line to the
 * next step and its content. An `active` one is the current step.
 *
 * @example
 * <TimelineItem status="completed">
 *     <TimelineStep />
 *     <TimelineConnector />
 *     <TimelineContent>Ordered</TimelineContent>
 * </TimelineItem>
 * @see TimelineItemModule, the whole of it from a few Props.
 */
export function TimelineItem({
    status = timelineItemProps.status.default,
    statusLabel = words[status],
    className,
    ...props
}: TimelineItemPropsType): ReactElement {
    const { orientation } = useContext(TimelineContext);

    return (
        <TimelineItemContext value={{ status, word: statusLabel }}>
            <li
                data-slot="timeline-item"
                data-status={status}
                {...props}
                className={cn(timelineItemClassName(orientation), className)}
                aria-current={status === "active" ? "step" : undefined}
            />
        </TimelineItemContext>
    );
}

/**
 * Renders the marker of a step. A `completed` or a `failed` one also says so in
 * words that are not shown, the `statusLabel` of its step. A screen reader skips
 * the children.
 *
 * @throws {Error} When it is not inside a `TimelineItem`.
 * @example
 * <TimelineStep />
 * @see {@link TimelineItem}
 */
export function TimelineStep({
    className,
    children,
    ...props
}: TimelineStepPropsType): ReactElement {
    const item = useContext(TimelineItemContext);
    const { variant } = useContext(TimelineContext);
    if (item === null) {
        throw new Error("TimelineStep must be inside a TimelineItem.");
    }

    const { status, word } = item;
    const ownMark = variant === "content" ? marks[status] : null;
    const mark = isDrawn(children) ? children : ownMark;

    return (
        <span
            data-slot="timeline-step"
            data-status={status}
            {...props}
            className={cn(
                timelineStepClassName({ status, variant }),
                mark !== null && "before:hidden",
                className,
            )}
        >
            {mark !== null && (
                <span
                    data-slot="timeline-step-mark"
                    className="contents"
                    aria-hidden="true"
                >
                    {mark}
                </span>
            )}
            {word !== undefined && <VisuallyHidden>{word}</VisuallyHidden>}
        </span>
    );
}

/**
 * Renders the line from a step to the next one. It is green up to the last
 * completed step, and the last step shows none.
 *
 * @example
 * <TimelineConnector className="bg-secondary-light" />
 * @see {@link TimelineStep}
 */
export function TimelineConnector({
    className,
    ...props
}: TimelineConnectorPropsType): ReactElement {
    const { orientation } = useContext(TimelineContext);

    return (
        <span
            aria-hidden="true"
            {...props}
            // Last, because the Timeline finds the line of its last step by it.
            data-slot="timeline-connector"
            className={cn(timelineConnectorClassName(orientation), className)}
        />
    );
}

/**
 * Renders what stands beside the marker of a step.
 *
 * @example
 * <TimelineContent>Ordered</TimelineContent>
 * @see {@link TimelineItem}
 */
export function TimelineContent({
    className,
    ...props
}: TimelineContentPropsType): ReactElement {
    const { orientation } = useContext(TimelineContext);

    return (
        <div
            data-slot="timeline-content"
            {...props}
            className={cn(timelineContentClassName(orientation), className)}
        />
    );
}
