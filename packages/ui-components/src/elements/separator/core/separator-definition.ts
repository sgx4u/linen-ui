/**
 * The styled Separator's Definition. The rule is drawn
 * with the `border` theme token.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Separator's `orientation` Prop: the way the rule runs. */
export type SeparatorOrientationType = keyof typeof orientationClasses;

/** A value of the Separator's `variant` Prop. */
export type SeparatorVariantType = keyof typeof variantClasses;

/** A value of the Separator's `size` Prop: how thick the line is. */
export type SeparatorSizeType = keyof typeof sizeClasses;

// Forced colors take a gradient away, so a line of any Variant is solid there.
const baseClasses = "shrink-0 forced-colors:bg-[CanvasText]";

const orientationClasses = {
    horizontal: "w-full",
    vertical: "min-h-full self-stretch",
} as const;

const variantClasses = {
    solid: "bg-border",
    dashed: "",
    gradient: "from-transparent via-border to-transparent",
} as const;

const sizeClasses = { sm: "", md: "", lg: "" } as const;

const separatorClasses = {
    base: baseClasses,
    variants: {
        orientation: orientationClasses,
        variant: variantClasses,
        size: sizeClasses,
    },
    conditionals: [
        { when: { orientation: "horizontal", size: "sm" }, apply: "h-px" },
        { when: { orientation: "horizontal", size: "md" }, apply: "h-0.5" },
        { when: { orientation: "horizontal", size: "lg" }, apply: "h-1" },
        { when: { orientation: "vertical", size: "sm" }, apply: "w-px" },
        { when: { orientation: "vertical", size: "md" }, apply: "w-0.5" },
        { when: { orientation: "vertical", size: "lg" }, apply: "w-1" },
        {
            when: { orientation: "horizontal", variant: "gradient" },
            apply: "bg-linear-to-r",
        },
        {
            when: { orientation: "vertical", variant: "gradient" },
            apply: "bg-linear-to-b",
        },
        {
            when: { orientation: "horizontal", variant: "dashed" },
            apply: "bg-[repeating-linear-gradient(to_right,var(--border)_0_8px,transparent_8px_16px)]",
        },
        {
            when: { orientation: "vertical", variant: "dashed" },
            apply: "bg-[repeating-linear-gradient(to_bottom,var(--border)_0_8px,transparent_8px_16px)]",
        },
    ] as const,
};

/** The Props of the Separator: the source of their values and defaults. */
export const separatorProps = {
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as SeparatorOrientationType[],
        default: "horizontal",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as SeparatorVariantType[],
        default: "solid",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as SeparatorSizeType[],
        default: "sm",
    },
    decorative: { type: "boolean", default: false },
} as const;

/**
 * The Separator: a rule that divides two groups of content. Its `decorative`
 * Prop marks one that carries no meaning.
 */
export const separatorDefinition: ComponentDefinitionType<
    typeof separatorProps
> = /* @__PURE__ */ defineComponent({
    name: "Separator",
    description: "Divides two groups of content with a rule.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "separator" },
    },
    children: [],
    props: separatorProps,
    classes: separatorClasses,
});

/**
 * Gives the classes of a Separator for one orientation, Variant and size.
 *
 * @example
 * separatorClassName({ orientation: "horizontal", variant: "solid", size: "sm" });
 * @see {@link separatorDefinition} The Definition of the Separator.
 */
export function separatorClassName(input: {
    /** The orientation to draw. */
    readonly orientation: SeparatorOrientationType;
    /** The Variant to draw. */
    readonly variant: SeparatorVariantType;
    /** The thickness to draw. */
    readonly size: SeparatorSizeType;
}): string {
    return classNameOf(separatorClasses, input);
}
