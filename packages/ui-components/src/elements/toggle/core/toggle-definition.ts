/**
 * The styled Toggle's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { buttonVariantClasses } from "../../button/core/button-definition.js";

/** A value of the Toggle's `variant` Prop. */
export type ToggleVariantType = keyof typeof variantClasses;
/** A value of the Toggle's `size` Prop. */
export type ToggleSizeType = keyof typeof sizeClasses;

const baseClasses = "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-[background-color,color,filter] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText]";

// The colors of a Toggle that is not pressed are those of the Button of the
// same variant. A filled one is not here, because a Toggle has that look when it
// is pressed.
const variantClasses = {
    ghost: "aria-pressed:bg-muted-light",
    outline: "aria-pressed:bg-muted-light",
    "primary-ghost": "aria-pressed:bg-primary aria-pressed:text-primary-foreground",
    "primary-light": "aria-pressed:bg-primary aria-pressed:text-primary-foreground",
    "primary-outline": "aria-pressed:bg-primary aria-pressed:text-primary-foreground",
    "secondary-ghost": "aria-pressed:bg-secondary aria-pressed:text-secondary-foreground",
    "secondary-light": "aria-pressed:bg-secondary aria-pressed:text-secondary-foreground",
    "secondary-outline": "aria-pressed:bg-secondary aria-pressed:text-secondary-foreground",
    "success-ghost": "aria-pressed:bg-success aria-pressed:text-success-foreground",
    "success-light": "aria-pressed:bg-success aria-pressed:text-success-foreground",
    "success-outline": "aria-pressed:bg-success aria-pressed:text-success-foreground",
    "warn-ghost": "aria-pressed:bg-warn aria-pressed:text-warn-foreground",
    "warn-light": "aria-pressed:bg-warn aria-pressed:text-warn-foreground",
    "warn-outline": "aria-pressed:bg-warn aria-pressed:text-warn-foreground",
    "danger-ghost": "aria-pressed:bg-danger aria-pressed:text-danger-foreground",
    "danger-light": "aria-pressed:bg-danger aria-pressed:text-danger-foreground",
    "danger-outline": "aria-pressed:bg-danger aria-pressed:text-danger-foreground",
    "muted-ghost": "aria-pressed:bg-muted aria-pressed:text-foreground",
    "muted-light": "aria-pressed:bg-muted aria-pressed:text-foreground",
    "muted-outline": "aria-pressed:bg-muted aria-pressed:text-foreground",
} as const;

const sizeClasses = {
    xs: "min-h-7 min-w-7 px-1.5 text-xs",
    sm: "min-h-8 min-w-8 px-2 text-sm",
    md: "min-h-10 min-w-10 px-3 text-sm",
    lg: "min-h-12 min-w-12 px-4 text-base",
    xl: "min-h-14 min-w-14 px-5 text-lg",
    // The same squares as those of a Button, for an icon alone.
    "icon-xs": "size-7 text-xs [&_svg:not([class*=size-])]:size-3.5",
    "icon-sm": "size-8 text-sm [&_svg:not([class*=size-])]:size-4",
    icon: "size-10 text-sm [&_svg:not([class*=size-])]:size-5",
    "icon-lg": "size-12 text-base [&_svg:not([class*=size-])]:size-6",
    "icon-xl": "size-14 text-lg [&_svg:not([class*=size-])]:size-7",
} as const;

const toggleClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
    },
};

/** The Props of the Toggle: the source of their values and defaults. */
export const toggleProps = {
    label: { type: "text", required: true },
    defaultPressed: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as ToggleVariantType[],
        default: "ghost",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as ToggleSizeType[],
        default: "md",
    },
} as const;

/**
 * The Toggle: a button that stays pressed, such as Bold.
 */
export const toggleDefinition: ComponentDefinitionType<typeof toggleProps> =
    /* @__PURE__ */ defineComponent({
        name: "Toggle",
        description: "A button that stays pressed.",
        pattern: "static",
        parts: {
            root: { element: "button", role: "button", nameRequired: true },
        },
        props: toggleProps,
        classes: toggleClasses,
    });

/**
 * Gives the classes of a Toggle for one Variant and size.
 *
 * The pressed look comes from `aria-pressed`, so the same classes cover both.
 *
 * @example
 * toggleClassName({ variant: "outline", size: "md" });
 * @see {@link toggleDefinition} The Definition of the Toggle.
 */
export function toggleClassName(input: {
    /** The Variant to draw. */
    readonly variant: ToggleVariantType;
    /** The size to draw. */
    readonly size: ToggleSizeType;
}): string {
    return cn(
        buttonVariantClasses[input.variant],
        classNameOf(toggleClasses, input),
    );
}
