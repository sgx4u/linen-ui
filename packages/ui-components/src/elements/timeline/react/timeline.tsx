/**
 * The styled Timeline. Markup and classes only.
 */

import {
    createContext,
    type ComponentPropsWithRef,
    type Context,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    timelineClassName,
    timelineProps,
    type TimelineOrientationType,
    type TimelineSizeType,
} from "../core/timeline-definition.js";
import { type TimelineMarkerType } from "../core/timeline-item-definition.js";

/** The props of Timeline, and every other one of an `ol`. */
export type TimelinePropsType = Omit<ComponentPropsWithRef<"ol">, "role"> & {
    /**
     * Whether the steps are below each other or side by side. The marker is
     * before the content of a `vertical` one and under that of a `horizontal`
     * one. With `vertical-reverse` and `horizontal-reverse` it is on the other
     * side.
     *
     * @defaultValue `"vertical"`
     */
    readonly orientation?: TimelineOrientationType | undefined;
    /**
     * The size of the markers, from `xs` to `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: TimelineSizeType | undefined;
    /**
     * How the markers are drawn: a disc with `filled`, a ring and a dot with
     * `outline`, or a ring around the number or the mark of the step with
     * `content`.
     * @defaultValue `"outline"`
     */
    readonly variant?: TimelineMarkerType | undefined;
};

/** What a Timeline tells its Parts. */
type TimelineSharedType = {
    /** The way the steps go. */
    readonly orientation: TimelineOrientationType;
    /** How the markers are drawn. */
    readonly variant: TimelineMarkerType;
};

/** Tells the Parts of a TimelineItem how the Timeline around them is drawn. */
export const TimelineContext: Context<TimelineSharedType> =
    createContext<TimelineSharedType>({
        orientation: timelineProps.orientation.default,
        variant: timelineProps.variant.default,
    });

/**
 * Renders the steps of a Timeline as an ordered list.
 *
 * Put `TimelineItem`s inside it. The list has no accessible name of its
 * own, and with no children it is empty.
 *
 * @example
 * <Timeline>
 *     <TimelineItem status="completed">
 *         <TimelineStep />
 *         <TimelineConnector />
 *         <TimelineContent>Ordered</TimelineContent>
 *     </TimelineItem>
 *     <TimelineItem status="active">
 *         <TimelineStep />
 *         <TimelineContent>Packed</TimelineContent>
 *     </TimelineItem>
 * </Timeline>
 * @see TimelineModule, the whole of it from a list.
 */
export function Timeline({
    orientation = timelineProps.orientation.default,
    size = timelineProps.size.default,
    variant = timelineProps.variant.default,
    className,
    children,
    ...props
}: TimelinePropsType): ReactElement {
    return (
        // Without the role, Safari does not read an unmarked list as one.
        <ol
            data-slot="timeline"
            {...props}
            className={cn(timelineClassName({ orientation, size }), className)}
            data-orientation={orientation}
            role="list"
        >
            <TimelineContext value={{ orientation, variant }}>
                {children}
            </TimelineContext>
        </ol>
    );
}
