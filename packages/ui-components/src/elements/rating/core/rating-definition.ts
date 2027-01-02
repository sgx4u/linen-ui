/**
 * The styled Rating's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Rating's `size` Prop. */
export type RatingSizeType = keyof typeof sizeClasses;

const sizeClasses = {
    xs: "[&_svg]:size-3",
    sm: "[&_svg]:size-4",
    md: "[&_svg]:size-5",
    lg: "[&_svg]:size-6",
    xl: "[&_svg]:size-8",
} as const;

const ratingClasses = {
    base: "inline-flex w-fit items-center rounded-md text-muted-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary in-data-pointer-input:has-focus-visible:outline-none has-disabled:opacity-50",
    variants: { size: sizeClasses },
};

/** The Props of the Rating: the source of their values and defaults. */
export const ratingProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultValue: { type: "number", min: 0, default: 0 },
    max: { type: "number", min: 1, whole: true, default: 5 },
    half: { type: "boolean", default: false },
    readOnly: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as RatingSizeType[],
        default: "md",
    },
} as const;

/**
 * The Rating: a number of stars, to choose or to read.
 */
export const ratingDefinition: ComponentDefinitionType<typeof ratingProps> =
    /* @__PURE__ */ defineComponent({
        name: "Rating",
        description: "A number of stars, to choose or to read.",
        pattern: "static",
        parts: {
            root: { element: "div", nameRequired: true },
            star: { element: "span" },
            input: { element: "input" },
        },
        props: ratingProps,
        classes: ratingClasses,
    });

/**
 * Gives the classes of a Rating for one size.
 *
 * @example
 * ratingClassName("md");
 * @see {@link ratingDefinition} The Definition of the Rating.
 */
export function ratingClassName(size: RatingSizeType): string {
    return classNameOf(ratingClasses, { size });
}
