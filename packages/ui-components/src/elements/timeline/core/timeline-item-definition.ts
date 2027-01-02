/**
 * The styled TimelineItem's Definition. The status is a color and a mark,
 * and a completed or a failed step says so in words too.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { TimelineOrientationType } from "./timeline-definition.js";

/** A value of the TimelineItem's `status` Prop: where the step stands. */
export type TimelineItemStatusType = keyof typeof statusClasses;

/** How the Timeline draws its markers: the value of its `variant` Prop. */
export type TimelineMarkerType = "filled" | "outline" | "content";

// `gap-[inherit]` takes the gap of the Timeline, for the line that crosses it.
const verticalClasses = "relative flex gap-x-2 gap-y-[inherit]";
const horizontalClasses = "relative flex min-w-0 items-center gap-x-[inherit] gap-y-3";

const timelineItemClasses = {
    base: "[counter-increment:timeline-step]",
    variants: {
        orientation: {
            vertical: verticalClasses,
            horizontal: `${horizontalClasses} flex-col-reverse`,
            "vertical-reverse": `${verticalClasses} flex-row-reverse`,
            "horizontal-reverse": `${horizontalClasses} flex-col`,
        },
    },
};

const stepClasses = "relative z-10 inline-flex size-(--marker) shrink-0 items-center justify-center rounded-full text-(length:--marker-text) leading-none font-medium transition-colors";

const ringClasses = "border-2";
const dotClasses = "before:absolute before:inset-0 before:m-auto before:size-[calc(var(--marker)/2)] before:rounded-full forced-colors:before:bg-[CanvasText]";

const statusClasses = {
    pending: "bg-muted text-muted-foreground",
    active: "bg-primary text-primary-foreground",
    completed: "bg-success text-success-foreground",
    failed: "bg-danger text-danger-foreground",
} as const;

const ringStatusClasses: Record<TimelineItemStatusType, string> = {
    pending: "border-muted text-muted-foreground before:bg-muted",
    active: "border-primary text-foreground before:bg-primary",
    completed: "border-success text-success-dark before:bg-success",
    failed: "border-danger text-danger-dark before:bg-danger",
};

// Green up to the last completed step, also when an item is inside its Node.
const connectorClasses = "absolute bg-muted after:absolute after:grid after:bg-inherit forced-colors:bg-[CanvasText] [:is([data-status=completed],:has(~[data-status=completed]),:has(~[data-ui-node]>[data-status=completed])>*)>&]:bg-success";

// The line goes to the end of its item, and `after` on through the gap: a grid of
// two empty tracks is as long as the gap between them.
const verticalLineClasses = "top-(--marker) bottom-0 w-0.5 gap-y-[inherit] after:inset-x-0 after:top-full after:grid-rows-[0px_0px] after:gap-y-[inherit]";
const horizontalLineClasses = "inset-s-[calc(50%+var(--marker)/2)] h-0.5 w-[calc(100%-var(--marker))] gap-x-[inherit] after:inset-y-0 after:inset-s-full after:grid-cols-[0px_0px] after:gap-x-[inherit]";

const lineClasses: Record<TimelineOrientationType, string> = {
    vertical: `${verticalLineClasses} inset-s-[calc(var(--marker)/2-1px)]`,
    horizontal: `${horizontalLineClasses} bottom-[calc(var(--marker)/2-1px)]`,
    "vertical-reverse": `${verticalLineClasses} inset-e-[calc(var(--marker)/2-1px)]`,
    "horizontal-reverse": `${horizontalLineClasses} top-[calc(var(--marker)/2-1px)]`,
};

/** The Props of the TimelineItem: the source of their values and defaults. */
export const timelineItemProps = {
    text: { type: "text" },
    status: {
        type: "enum",
        values: Object.keys(statusClasses) as TimelineItemStatusType[],
        default: "pending",
    },
} as const;

/**
 * The TimelineItem: one step of a Timeline, an `li` with a marker for its
 * status. It takes any child.
 */
export const timelineItemDefinition: ComponentDefinitionType<
    typeof timelineItemProps
> = /* @__PURE__ */ defineComponent({
    name: "TimelineItem",
    description: "One step of a Timeline.",
    pattern: "static",
    parts: { root: { element: "li" } },
    children: "any",
    props: timelineItemProps,
    classes: { base: timelineItemClasses.base },
});

/**
 * Gives the classes of a TimelineItem: where its marker is beside its content.
 *
 * @example
 * timelineItemClassName("vertical");
 * @see {@link timelineItemDefinition} The Definition of the TimelineItem.
 */
export function timelineItemClassName(
    orientation: TimelineOrientationType,
): string {
    return classNameOf(timelineItemClasses, { orientation });
}

/**
 * Gives the classes of the marker of a step. `filled` is a disc, `outline` a
 * ring with a dot, and `content` a ring around a number or a mark.
 *
 * @example
 * timelineStepClassName({ status: "completed", variant: "outline" });
 * @see {@link timelineItemDefinition} The Definition of the TimelineItem.
 */
export function timelineStepClassName(input: {
    /** Where the step stands. */
    readonly status: TimelineItemStatusType;
    /** How the marker is drawn. */
    readonly variant: TimelineMarkerType;
}): string {
    return cn(
        stepClasses,
        input.variant === "filled"
            ? ["forced-colors:border", statusClasses[input.status]]
            : [ringClasses, ringStatusClasses[input.status]],
        input.variant === "outline" && dotClasses,
    );
}

/**
 * Gives the classes of the line from a step to the next one.
 *
 * @example
 * timelineConnectorClassName("vertical");
 * @see {@link timelineStepClassName} Gives the classes of the marker.
 */
export function timelineConnectorClassName(
    orientation: TimelineOrientationType,
): string {
    return cn(connectorClasses, lineClasses[orientation]);
}

/**
 * Gives the classes of what stands beside the marker of a step.
 *
 * @example
 * timelineContentClassName("vertical");
 * @see {@link timelineStepClassName} Gives the classes of the marker.
 */
export function timelineContentClassName(
    orientation: TimelineOrientationType,
): string {
    return cn(
        "min-w-0 wrap-break-word",
        orientation.startsWith("horizontal")
            ? "max-w-full text-center"
            : "text-start",
    );
}
