/**
 * The ScrollHint's Definition: a region with no scrollbar, whose edges fade
 * where they hide content.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { scrollAreaProps } from "../../scroll-area/core/scroll-area-definition.js";

/** A value of the ScrollHint's `fadeColor` Prop. */
export type ScrollHintFadeColorType = keyof typeof fadeColorClasses;
/** A value of the ScrollHint's `fadeSize` Prop. */
export type ScrollHintFadeSizeType = keyof typeof fadeSizeClasses;

const fadeColorClasses = {
    background: "[--hint-color:var(--color-background)]",
    "background-light": "[--hint-color:var(--color-background-light)]",
    "muted-light": "[--hint-color:var(--color-muted-light)]",
    muted: "[--hint-color:var(--color-muted)]",
    card: "[--hint-color:var(--color-card)]",
} as const;

const fadeSizeClasses = {
    xs: "[--hint-size:1.5rem]",
    sm: "[--hint-size:2rem]",
    md: "[--hint-size:2.5rem]",
    lg: "[--hint-size:3.5rem]",
    xl: "[--hint-size:5rem]",
} as const;

const scrollHintClasses = {
    // The corners of the box cut the fades.
    base: "size-full min-h-0 min-w-0 overflow-hidden",
    variants: { fadeColor: fadeColorClasses, fadeSize: fadeSizeClasses },
};

/** The Props of the ScrollHint: the source of their values and defaults. */
export const scrollHintProps = {
    label: { type: "text", required: true },
    orientation: {
        type: "enum",
        values: scrollAreaProps.orientation
            .values as typeof scrollAreaProps.orientation.values,
        default: "vertical",
    },
    fadeColor: {
        type: "enum",
        values: Object.keys(fadeColorClasses) as ScrollHintFadeColorType[],
        default: "background",
    },
    fadeSize: {
        type: "enum",
        values: Object.keys(fadeSizeClasses) as ScrollHintFadeSizeType[],
        default: "md",
    },
    height: { type: "number", min: 1 },
} as const;

/**
 * The ScrollHint: a region whose edges fade where they hide content. A
 * ScrollArea with `hints` does the same.
 */
export const scrollHintDefinition: ComponentDefinitionType<
    typeof scrollHintProps
> = /* @__PURE__ */ defineComponent({
    name: "ScrollHint",
    description: "A region whose edges fade where they hide content.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        region: { element: "div", role: "region", nameRequired: true },
    },
    children: "any",
    props: scrollHintProps,
    nameProp: "label",
    classes: scrollHintClasses,
});

/**
 * Gives the classes of the box around the region and its fades.
 *
 * @example
 * scrollHintClassName({ fadeColor: "background", fadeSize: "md" });
 * @see {@link scrollHintDefinition} The Definition of the ScrollHint.
 */
export function scrollHintClassName(input: {
    /** The color behind the content. */
    readonly fadeColor: ScrollHintFadeColorType;
    /** How far a fade reaches. */
    readonly fadeSize: ScrollHintFadeSizeType;
}): string {
    return classNameOf(scrollHintClasses, input);
}
