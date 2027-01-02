/**
 * The styled Timeline's Definition: the list, and how big its markers are.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Timeline's `orientation` Prop. */
export type TimelineOrientationType = keyof typeof orientationClasses;
/** A value of the Timeline's `size` Prop: how big its markers are. */
export type TimelineSizeType = keyof typeof sizeClasses;

// In a Page document each item is inside the `div` of its Node, which passes the
// gap on to it. The last item has no line, because no step comes after it. Each
// Timeline counts its own steps, also one inside a step of another.
const baseClasses = "m-0 max-w-full list-none gap-6 ps-0 [counter-reset:timeline-step] *:data-ui-node:gap-[inherit] [&>:last-child>[data-slot=timeline-connector]]:hidden [&>[data-ui-node]:last-child>*>[data-slot=timeline-connector]]:hidden";

const orientationClasses = {
    vertical: "flex flex-col",
    // Columns of one width, so a line reaches from the middle of one to the next.
    horizontal: "grid w-fit auto-cols-fr grid-flow-col",
    "vertical-reverse": "flex flex-col",
    "horizontal-reverse": "grid w-fit auto-cols-fr grid-flow-col",
} as const;

const sizeClasses = {
    xs: "[--marker-text:0.75rem] [--marker:1rem]",
    sm: "[--marker-text:0.75rem] [--marker:1.25rem]",
    md: "[--marker-text:0.875rem] [--marker:1.5rem]",
    lg: "[--marker-text:1rem] [--marker:1.75rem]",
    xl: "[--marker-text:1rem] [--marker:2rem]",
} as const;

const timelineClasses = {
    base: baseClasses,
    variants: { orientation: orientationClasses, size: sizeClasses },
};

/** The Props of the Timeline: the source of their values and defaults. */
export const timelineProps = {
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as TimelineOrientationType[],
        default: "vertical",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as TimelineSizeType[],
        default: "md",
    },
    variant: {
        type: "enum",
        values: ["filled", "outline", "content"],
        default: "outline",
    },
} as const;

/**
 * The Timeline: an ordered list of steps whose children are TimelineItems
 * only.
 */
export const timelineDefinition: ComponentDefinitionType<typeof timelineProps> =
    /* @__PURE__ */ defineComponent({
        name: "Timeline",
        description: "Steps in order, each with its status.",
        pattern: "static",
        parts: { root: { element: "ol" } },
        children: ["TimelineItem"],
        props: timelineProps,
        classes: timelineClasses,
    });

/**
 * Gives the classes of a Timeline for one orientation and size.
 *
 * @example
 * timelineClassName({ orientation: "vertical", size: "md" });
 * @see {@link timelineDefinition} The Definition of the Timeline.
 */
export function timelineClassName(input: {
    /** The direction of the steps. */
    readonly orientation: TimelineOrientationType;
    /** The size of the markers. */
    readonly size: TimelineSizeType;
}): string {
    return classNameOf(timelineClasses, input);
}
