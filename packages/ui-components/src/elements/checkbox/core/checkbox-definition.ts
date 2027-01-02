/**
 * The styled Checkbox's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Checkbox's `variant` Prop. */
export type CheckboxVariantType = keyof typeof variantClasses;
/** A value of the Checkbox's `size` Prop. */
export type CheckboxSizeType = keyof typeof sizeClasses;
/** A value of the Checkbox's `state` Prop: `none`, or the variant it shows. */
export type CheckboxStateType = (typeof states)[number];

const baseClasses = "peer shrink-0 cursor-pointer appearance-none border-2 bg-background transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger forced-colors:checked:bg-[Highlight] forced-colors:indeterminate:bg-[Highlight]";

const variantClasses = {
    primary: "border-primary checked:bg-primary indeterminate:bg-primary",
    secondary: "border-secondary checked:bg-secondary indeterminate:bg-secondary",
    success: "border-success checked:bg-success indeterminate:bg-success",
    warn: "border-warn checked:bg-warn indeterminate:bg-warn",
    danger: "border-danger checked:bg-danger indeterminate:bg-danger",
} as const;

const sizeClasses = {
    sm: "size-4 rounded-sm",
    md: "size-5 rounded-md",
    lg: "size-6 rounded-md",
    xl: "size-7 rounded-lg",
} as const;

const states = ["none", "success", "warn", "danger"] as const;

const checkboxClasses = {
    base: baseClasses,
    variants: {
        variant: variantClasses,
        size: sizeClasses,
    },
};

/** The Props of the Checkbox: the source of their values and defaults. */
export const checkboxProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    defaultChecked: { type: "boolean", default: false },
    indeterminate: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as CheckboxVariantType[],
        default: "primary",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as CheckboxSizeType[],
        default: "md",
    },
    state: {
        type: "enum",
        values: states as typeof states,
        default: "none",
    },
} as const;

/**
 * The Checkbox: turns one choice on or off. A Label names it.
 */
export const checkboxDefinition: ComponentDefinitionType<typeof checkboxProps> =
    /* @__PURE__ */ defineComponent({
        name: "Checkbox",
        description: "Turns one choice on or off.",
        pattern: "static",
        parts: { root: { element: "span" }, input: { element: "input" } },
        props: checkboxProps,
        classes: checkboxClasses,
    });

/**
 * Gives the classes of the `input` of a Checkbox. The mark is drawn over it. A
 * state other than `none` takes the color of the variant of the same name.
 *
 * @example
 * checkboxClassName({ variant: "primary", size: "md", state: "none" });
 * @see {@link checkboxDefinition} The Definition of the Checkbox.
 * @see {@link checkboxMarkClassName} Gives the classes of the mark.
 */
export function checkboxClassName(input: {
    /** The color of the border, and of the box while it is on. */
    readonly variant: CheckboxVariantType;
    /** The size to draw. */
    readonly size: CheckboxSizeType;
    /** How it stands, which wins over the variant. */
    readonly state: CheckboxStateType;
}): string {
    const { variant, size, state } = input;

    return classNameOf(checkboxClasses, {
        variant: state === "none" ? variant : state,
        size,
    });
}

/**
 * Gives the classes of the mark of a Checkbox, which draws itself as the box is
 * turned on.
 *
 * @example
 * checkboxMarkClassName();
 * @see {@link checkboxClassName} Gives the classes of the `input`.
 */
export function checkboxMarkClassName(): string {
    return "pointer-events-none absolute inset-0 size-full fill-none stroke-background stroke-2 p-1 transition-[stroke-dashoffset] duration-slow [stroke-dasharray:16] [stroke-dashoffset:16] peer-checked:[stroke-dashoffset:0] peer-indeterminate:[stroke-dashoffset:0] motion-reduce:transition-none forced-colors:stroke-[HighlightText]";
}
