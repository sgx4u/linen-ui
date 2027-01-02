/** The Marquee's Definition: content that keeps moving in a row or a column. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Marquee's `orientation` Prop. */
export type MarqueeOrientationType = keyof typeof orientationClasses;
/** A value of the Marquee's `gap` Prop. */
export type MarqueeGapType = keyof typeof gapClasses;

const orientationClasses = {
    // The column may be narrower than the content, so a box around the Marquee that
    // grows with what it holds does not grow for it, and a long text is cut short.
    horizontal: "w-full grid-cols-[minmax(0,max-content)] motion-reduce:overflow-x-auto",
    vertical: "h-full grid-cols-[minmax(0,1fr)] motion-reduce:overflow-y-auto",
} as const;

const gapClasses = {
    xs: "[--marquee-gap:--spacing(2)]",
    sm: "[--marquee-gap:--spacing(3)]",
    md: "[--marquee-gap:--spacing(4)]",
    lg: "[--marquee-gap:--spacing(6)]",
    xl: "[--marquee-gap:--spacing(10)]",
} as const;

const fadeClasses = {
    horizontal: "mask-x-from-90% mask-x-to-100% focus-visible:mask-none",
    vertical: "mask-y-from-85% mask-y-to-100% focus-visible:mask-none",
} as const;

const marqueeClasses = {
    base: "grid min-w-0 overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    variants: { orientation: orientationClasses, gap: gapClasses },
};

/** The Props of the Marquee: the source of their values and defaults. */
export const marqueeProps = {
    label: { type: "text", default: "Moving content" },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as MarqueeOrientationType[],
        default: "horizontal",
    },
    gap: {
        type: "enum",
        values: Object.keys(gapClasses) as MarqueeGapType[],
        default: "md",
    },
    speed: { type: "number", min: 1, default: 40 },
    reverse: { type: "boolean", default: false },
    fade: { type: "boolean", default: true },
    paused: { type: "boolean", default: false },
} as const;

/** The Marquee: a row or a column of content that keeps moving. */
export const marqueeDefinition: ComponentDefinitionType<typeof marqueeProps> =
    /* @__PURE__ */ defineComponent({
        name: "Marquee",
        description: "A row or a column of content that keeps moving.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: marqueeProps,
        classes: marqueeClasses,
    });

/**
 * Gives the classes of the box of a Marquee.
 *
 * @example
 * marqueeClassName({ orientation: "horizontal", gap: "md", fade: true });
 * @see {@link marqueeTrackClassName} Gives those of one round of the content.
 */
export function marqueeClassName(input: {
    /** The way it moves. */
    readonly orientation: MarqueeOrientationType;
    /** The space between two things. */
    readonly gap: MarqueeGapType;
    /** Whether the content fades at the ends of the box. */
    readonly fade: boolean;
}): string {
    const { orientation, gap, fade } = input;
    const classes = classNameOf(marqueeClasses, { orientation, gap });

    return fade ? `${classes} ${fadeClasses[orientation]}` : classes;
}

/**
 * Gives the classes of one round of the content.
 *
 * @example
 * marqueeTrackClassName("horizontal");
 * @see {@link marqueeClassName} Gives those of the box.
 */
export function marqueeTrackClassName(
    orientation: MarqueeOrientationType,
): string {
    return orientation === "horizontal"
        ? "flex min-w-max shrink-0 items-center gap-(--marquee-gap)"
        : "flex shrink-0 flex-col gap-(--marquee-gap)";
}
