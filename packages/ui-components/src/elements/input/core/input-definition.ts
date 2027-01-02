/**
 * The styled Input's Definition, with the look every text field shares.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Input's `variant` Prop. */
export type InputVariantType = keyof typeof variantClasses;
/** A value of the Input's `size` Prop. */
export type InputSizeType = keyof typeof sizeClasses;
/** A value of the Input's `state` Prop. */
export type InputStateType = keyof typeof stateClasses;

// Focus is a line and a soft ring around it, for the keys and the pointer. With
// forced colors the ring is gone, and the hidden outline shows.
const baseClasses = "w-full min-w-20 rounded-md border text-foreground transition-[color,background-color,border-color,box-shadow] file:me-3 file:border-0 file:bg-transparent file:font-medium placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-danger-light aria-invalid:inset-ring-danger";

const variantClasses = {
    outline: "bg-background",
    filled: "border-transparent bg-muted-accent",
    ghost: "border-transparent bg-transparent",
    // Focus shows on the border itself, without a ring around it. The one inside
    // makes the line 2 pixels.
    border: "bg-background focus-visible:ring-0 focus-visible:inset-ring-1 focus-visible:inset-ring-primary",
} as const;

const sizeClasses = {
    xs: "min-h-7 px-2 py-0.5 text-xs",
    sm: "min-h-8 px-2 py-1 text-sm",
    md: "min-h-10 px-3 py-2 text-sm",
    lg: "min-h-12 px-4 py-2.5 text-base",
    xl: "min-h-14 px-5 py-3 text-lg",
} as const;

const stateClasses = {
    none: "",
    success: "border-success focus-visible:border-success focus-visible:ring-success-light focus-visible:inset-ring-success",
    warn: "border-warn focus-visible:border-warn focus-visible:ring-warn-light focus-visible:inset-ring-warn",
    danger: "border-danger focus-visible:border-danger focus-visible:ring-danger-light focus-visible:inset-ring-danger",
} as const;

const inputClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
        state: stateClasses,
    },
};

/** The Props of the Input: the source of their values and defaults. */
export const inputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    type: {
        type: "enum",
        values: [
            "text",
            "email",
            "password",
            "number",
            "tel",
            "url",
            "search",
            "date",
        ],
        default: "text",
    },
    placeholder: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as InputVariantType[],
        default: "outline",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as InputSizeType[],
        default: "md",
    },
    state: {
        type: "enum",
        values: Object.keys(stateClasses) as InputStateType[],
        default: "none",
    },
} as const;

/**
 * The Input: a field for one line of text. A Label names it.
 */
export const inputDefinition: ComponentDefinitionType<typeof inputProps> =
    /* @__PURE__ */ defineComponent({
        name: "Input",
        description: "A field for one line of text.",
        pattern: "static",
        parts: { root: { element: "input" } },
        props: inputProps,
        classes: inputClasses,
    });

/**
 * Gives the classes of a text field for one Variant, size and state.
 *
 * The disabled and invalid looks come from the attributes `disabled` and
 * `aria-invalid`, so the same classes cover those.
 *
 * @example
 * inputClassName({ variant: "outline", size: "md", state: "none" });
 * @see {@link inputDefinition} The Definition of the Input.
 */
export function inputClassName(input: {
    /** The Variant to draw. */
    readonly variant: InputVariantType;
    /** The size to draw. */
    readonly size: InputSizeType;
    /** The state to draw. */
    readonly state: InputStateType;
}): string {
    return classNameOf(inputClasses, input);
}
