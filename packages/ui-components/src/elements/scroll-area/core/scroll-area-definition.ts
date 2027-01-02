/**
 * The styled ScrollArea's Definition. Smooth scrolling is CSS and stops
 * under reduced motion. `follow` and `hints` use the scroll Behaviors.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the ScrollArea's `orientation` Prop: the way it scrolls. */
export type ScrollAreaOrientationType = keyof typeof orientationClasses;

// `relative` holds words hidden with `sr-only`, which are absolute, so they
// scroll with the content and do not make the page longer.
const baseClasses = "peer relative size-full min-h-0 min-w-0 scrollbar-thin focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary";
const orientationClasses = {
    vertical: "overflow-x-hidden overflow-y-auto",
    horizontal: "overflow-x-auto overflow-y-hidden",
    both: "overflow-auto",
} as const;

/**
 * A value of the ScrollArea's `scrollbarGap` Prop: the space between the content
 * and the scrollbar.
 */
export type ScrollAreaScrollbarGapType = keyof typeof gapClasses;

// The room lies inside the region, beside each scrollbar.
const gapClasses = {
    xs: { vertical: "pe-1", horizontal: "pb-1", both: "pe-1 pb-1" },
    sm: { vertical: "pe-2", horizontal: "pb-2", both: "pe-2 pb-2" },
    md: { vertical: "pe-3", horizontal: "pb-3", both: "pe-3 pb-3" },
    lg: { vertical: "pe-4", horizontal: "pb-4", both: "pe-4 pb-4" },
    xl: { vertical: "pe-6", horizontal: "pb-6", both: "pe-6 pb-6" },
} as const;

/** An edge of the area that can hide content. */
export type ScrollAreaEdgeType = "top" | "right" | "bottom" | "left";

// Solid at the edge, and eased from there, so no line shows where it starts.
// What stands on another color than the page gives it in `--hint-color`,
// and what has to hide more at the edge gives that length in `--hint-solid`.
// `--hint-size` is how far the fade reaches.
const hintFade = "[--hint-from:var(--hint-color,var(--color-background))] [--hint-fade:var(--hint-from)_var(--hint-solid,0px),color-mix(in_oklab,var(--hint-from)_98%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.15),color-mix(in_oklab,var(--hint-from)_90%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.3),color-mix(in_oklab,var(--hint-from)_72%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.45),color-mix(in_oklab,var(--hint-from)_48%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.6),color-mix(in_oklab,var(--hint-from)_24%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.75),color-mix(in_oklab,var(--hint-from)_8%,transparent)_calc(var(--hint-solid,0px)+(100%-var(--hint-solid,0px))*0.88),transparent]";

const hintClasses: Record<ScrollAreaEdgeType, string> = {
    top: "inset-x-0 top-0 h-(--hint-size,2.5rem) bg-[linear-gradient(to_bottom,var(--hint-fade))]",
    right: "inset-y-0 right-0 w-(--hint-size,2.5rem) bg-[linear-gradient(to_left,var(--hint-fade))]",
    bottom: "inset-x-0 bottom-0 h-(--hint-size,2.5rem) bg-[linear-gradient(to_top,var(--hint-fade))]",
    left: "inset-y-0 left-0 w-(--hint-size,2.5rem) bg-[linear-gradient(to_right,var(--hint-fade))]",
};

const scrollAreaClasses = {
    base: baseClasses,
    variants: { orientation: orientationClasses },
};

/** The Props of the ScrollArea: the source of their values and defaults. */
export const scrollAreaProps = {
    label: { type: "text", required: true },
    height: { type: "number", min: 1 },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as ScrollAreaOrientationType[],
        default: "both",
    },
    follow: { type: "boolean", default: false },
    hints: { type: "boolean", default: false },
    smooth: { type: "boolean", default: false },
    scrollPageAtEnd: { type: "boolean", default: false },
    scrollbarGap: {
        type: "enum",
        values: Object.keys(gapClasses) as ScrollAreaScrollbarGapType[],
    },
} as const;

/**
 * The ScrollArea: a region that scrolls, named by its `label` Prop. `follow`
 * and `hints` turn on the scroll Behaviors.
 */
export const scrollAreaDefinition: ComponentDefinitionType<
    typeof scrollAreaProps
> = /* @__PURE__ */ defineComponent({
    name: "ScrollArea",
    description: "A region that scrolls.",
    pattern: "static",
    parts: { root: { element: "div" }, hint: { element: "button" } },
    children: "any",
    props: scrollAreaProps,
    nameProp: "label",
    classes: scrollAreaClasses,
});

/**
 * Gives the classes of a ScrollArea for one orientation.
 *
 * @example
 * scrollAreaClassName({ orientation: "vertical", smooth: true });
 * @see {@link scrollAreaDefinition} The Definition of the ScrollArea.
 * @see {@link scrollAreaHintClassName} Gives the classes of the fade over one
 * edge.
 */
export function scrollAreaClassName(input: {
    /** The way the area scrolls. */
    readonly orientation: ScrollAreaOrientationType;
    /** Whether scrolling is smooth; reduced motion turns it off again. */
    readonly smooth: boolean;
    /** The space between the content and the scrollbar; left out, none. */
    readonly scrollbarGap?: ScrollAreaScrollbarGapType | undefined;
}): string {
    return cn(
        classNameOf(scrollAreaClasses, { orientation: input.orientation }),
        input.smooth && "scroll-smooth motion-reduce:scroll-auto",
        input.scrollbarGap && gapClasses[input.scrollbarGap][input.orientation],
    );
}

/**
 * Gives the classes of the fade over one edge.
 *
 * For a mouse the fade is also the control that steps toward that edge. On a
 * touch screen a finger goes through it, to the content.
 *
 * @example
 * scrollAreaHintClassName("bottom");
 * @see {@link scrollAreaDefinition} The Definition of the ScrollArea.
 * @see {@link scrollAreaClassName} Gives the classes of a ScrollArea
 * for one orientation.
 */
export function scrollAreaHintClassName(edge: ScrollAreaEdgeType): string {
    return cn(
        "absolute z-10 flex items-center justify-center text-foreground pointer-coarse:pointer-events-none",
        hintFade,
        hintClasses[edge],
    );
}
