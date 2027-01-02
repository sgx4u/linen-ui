/**
 * The styled Text's Definition. The classes set the
 * size and weight; the color follows the theme tokens.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType, PropsOfType } from "linen-ui";

/** A value of the Text's `as` Prop: the element the words are drawn as. */
export type TextElementType = NonNullable<
    PropsOfType<typeof textDefinition>["as"]
>;

/** A value of the Text's `variant` Prop: the size and weight of the words. */
export type TextVariantType = keyof typeof variantClasses;

/** A value of the Text's `color` Prop. */
export type TextColorType = keyof typeof colorClasses;

const variantClasses = {
    display: "text-4xl font-bold laptop:text-5xl",
    heading: "text-3xl font-bold laptop:text-4xl",
    title: "text-xl font-bold laptop:text-2xl",
    subheading: "text-lg font-semibold laptop:text-xl",
    subtitle: "text-lg leading-6 font-semibold",
    body: "text-base",
    small: "text-sm text-muted-foreground",
    tag: "text-xs font-medium tracking-wider uppercase",
} as const;

const colorClasses = {
    // The color of the variant or of what is around the Text.
    default: "",
    primary: "text-primary",
    secondary: "text-secondary-dark",
    success: "text-success-dark",
    warn: "text-warn-dark",
    danger: "text-danger-dark",
    muted: "text-muted-foreground",
} as const;

const textClasses = {
    // In a table cell it keeps words whole: the cell would squash it into letters.
    base: "wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap",
    variants: { variant: variantClasses, color: colorClasses },
};

/** The Props of the Text: the source of their values and defaults. */
export const textProps = {
    text: { type: "text", required: true },
    as: {
        type: "enum",
        values: [
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "p",
            "span",
            "pre",
            "code",
        ],
        default: "p",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as TextVariantType[],
        default: "body",
    },
    color: {
        type: "enum",
        values: Object.keys(colorClasses) as TextColorType[],
        default: "default",
    },
} as const;

/**
 * The Text: a heading, a paragraph or a phrase. An `as` of `h1` to `h6` makes
 * it a heading of that level.
 */
export const textDefinition: ComponentDefinitionType<typeof textProps> =
    /* @__PURE__ */ defineComponent({
        name: "Text",
        description: "Words: a heading, a paragraph, or a phrase.",
        pattern: "static",
        parts: {
            root: { element: "p" },
        },
        children: [],
        props: textProps,
        classes: textClasses,
        heading: {
            prop: "as",
            levels: { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 },
        },
    });

/**
 * Gives the classes of a Text for one Variant and color.
 *
 * @example
 * textClassName({ variant: "title", color: "default" });
 * @see {@link textDefinition} The Definition of the Text.
 */
export function textClassName(input: {
    /** The Variant to draw. */
    readonly variant: TextVariantType;
    /** The color of the words. */
    readonly color: TextColorType;
}): string {
    return classNameOf(textClasses, input);
}

/**
 * Gives only the class of a color, for another Component with words in it.
 *
 * @example
 * textColorClassName("danger");
 * @see {@link textClassName} Gives all classes of a Text.
 */
export function textColorClassName(color: TextColorType): string {
    return colorClasses[color];
}
