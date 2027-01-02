/**
 * The styled Badge's Definition. The classes
 * follow the theme tokens, so each variant changes with the Theme.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Badge's `variant` Prop. */
export type BadgeVariantType = keyof typeof variantClasses;

/** A value of the Badge's `size` Prop. */
export type BadgeSizeType = keyof typeof sizeClasses;
/** A value of the Badge's `radius` Prop: how round the corners are. */
export type BadgeRadiusType = keyof typeof radiusClasses;

/**
 * The Badge has the height of its size, also in a taller row, and is taller only
 * when its words wrap. It keeps its width beside other content and breaks a word
 * only when the word is wider than the container. In a table cell it keeps words
 * whole, because the cell would squash it into letters.
 */
const baseClasses = "inline-flex h-fit w-fit max-w-full shrink-0 items-center justify-center gap-1.5 text-center font-medium wrap-anywhere in-[td,th]:wrap-break-word forced-colors:border [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3";

const variantClasses = {
    primary: "bg-primary text-primary-foreground",

    "primary-light": "bg-primary-accent text-primary-dark",

    "primary-outline": "border border-primary bg-transparent text-primary",

    secondary: "bg-secondary text-secondary-foreground",

    "secondary-light": "bg-secondary-accent text-secondary-dark",

    "secondary-outline": "border border-secondary bg-transparent text-secondary-dark",

    success: "bg-success text-success-foreground",

    "success-light": "bg-success-accent text-success-dark",

    "success-outline": "border border-success bg-transparent text-success-dark",

    warn: "bg-warn text-warn-foreground",

    "warn-light": "bg-warn-accent text-warn-dark",

    "warn-outline": "border border-warn bg-transparent text-warn-dark",

    danger: "bg-danger text-danger-foreground",

    "danger-light": "bg-danger-accent text-danger-dark",

    "danger-outline": "border border-danger bg-transparent text-danger-dark",

    muted: "bg-muted text-muted-foreground",

    "muted-light": "bg-muted-accent text-muted-foreground",

    "muted-outline": "border bg-transparent text-muted-foreground",
    outline: "border bg-transparent",
} as const;

const sizeClasses = {
    xs: "min-h-4.5 px-2 text-xs",
    sm: "min-h-5 px-2.5 text-xs",
    md: "min-h-5.5 px-3 text-xs",
    lg: "min-h-6 px-3.5 text-xs",
    xl: "min-h-7 px-4 text-sm",
    "2xl": "min-h-8 px-4.5 text-sm",
    // A dot of color, which has no words to make room for.
    "status-sm": "size-2",
    status: "size-3",
    "status-lg": "size-4",
} as const;

const radiusClasses = {
    none: "rounded-none",
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    xl: "rounded-xl",
    "2xl": "rounded-2xl",
    "3xl": "rounded-3xl",
    "4xl": "rounded-4xl",
    full: "rounded-full",
} as const;

const badgeClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
        radius: radiusClasses,
    },
    conditionals: [
        {
            // A dot has no words to carry the color, so its edge does.
            when: {
                variant: [
                    "primary-light",
                    "secondary-light",
                    "success-light",
                    "warn-light",
                    "danger-light",
                    "muted",
                    "muted-light",
                    "muted-outline",
                ],
                size: ["status-sm", "status", "status-lg"],
            },
            apply: "border border-current",
        },
        {
            when: {
                variant: "outline",
                size: ["status-sm", "status", "status-lg"],
            },
            apply: "border-muted-foreground",
        },
    ],
} as const;

/** The Props of the Badge: the source of their values and defaults. */
export const badgeProps = {
    label: { type: "text", required: true },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as BadgeVariantType[],
        default: "primary",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as BadgeSizeType[],
        default: "md",
    },
    radius: {
        type: "enum",
        values: Object.keys(radiusClasses) as BadgeRadiusType[],
        default: "full",
    },
} as const;

/** The Badge: a word or two that marks a state or a count. */
export const badgeDefinition: ComponentDefinitionType<typeof badgeProps> =
    /* @__PURE__ */ defineComponent({
        name: "Badge",
        description: "Marks a state or a count in a word or two. A status size is a dot, which hides its label.",
        pattern: "static",
        parts: {
            root: { element: "span", nameRequired: true },
        },
        children: [],
        props: badgeProps,
        classes: badgeClasses,
    });

/**
 * Gives the classes of a Badge for one Variant, size and radius.
 *
 * @example
 * badgeClassName({
 *     variant: "success",
 *     size: "md",
 *     radius: "full",
 * });
 * @see {@link badgeDefinition} The Definition of the Badge.
 */
export function badgeClassName(input: {
    /** The variant to draw. */
    readonly variant: BadgeVariantType;
    /** The size to draw. */
    readonly size: BadgeSizeType;
    /** How round the corners are. */
    readonly radius: BadgeRadiusType;
}): string {
    return classNameOf(badgeClasses, input);
}
