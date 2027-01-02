/**
 * The styled InputOtp's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";
import type { InputStateType } from "../../input/core/input-definition.js";

/** A value of the InputOtp's `size` Prop. */
export type InputOtpSizeType = keyof typeof sizeClasses;

const sizeClasses = {
    xs: "h-7 text-xs [--slot:1.75rem]",
    sm: "h-8 text-sm [--slot:2rem]",
    md: "h-10 text-sm [--slot:2.5rem]",
    lg: "h-12 text-base [--slot:3rem]",
    xl: "h-14 text-lg [--slot:3.5rem]",
} as const;

const slotStateClasses: Record<InputStateType, string> = {
    none: "",
    success: "border-success peer-focus-visible:data-current:border-success peer-focus-visible:data-current:ring-success-light",
    warn: "border-warn peer-focus-visible:data-current:border-warn peer-focus-visible:data-current:ring-warn-light",
    danger: "border-danger peer-focus-visible:data-current:border-danger peer-focus-visible:data-current:ring-danger-light",
};

const inputOtpClasses = {
    base: "relative inline-flex w-fit gap-2 has-disabled:opacity-50",
    variants: { size: sizeClasses },
};

/** The Props of the InputOtp: the source of their values and defaults. */
export const inputOtpProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    maxLength: { type: "number", min: 1, whole: true, default: 6 },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as InputOtpSizeType[],
        default: "md",
    },
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The InputOtp: a field for a code of a known length, with one box a character.
 */
export const inputOtpDefinition: ComponentDefinitionType<typeof inputOtpProps> =
    /* @__PURE__ */ defineComponent({
        name: "InputOtp",
        description: "A field for a code sent to the user.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            input: { element: "input", nameRequired: true },
            slot: { element: "span" },
        },
        props: inputOtpProps,
        classes: inputOtpClasses,
    });

/**
 * Gives the classes of an InputOtp for one size.
 *
 * @example
 * inputOtpClassName("md");
 * @see {@link inputOtpDefinition} The Definition of the InputOtp.
 * @see {@link inputOtpSlotClassName} Gives the classes of one box.
 */
export function inputOtpClassName(size: InputOtpSizeType): string {
    return classNameOf(inputOtpClasses, { size });
}

/**
 * Gives the classes of one box for one state. The box the next character goes to has
 * `data-current` while the field has focus.
 *
 * @example
 * inputOtpSlotClassName("none");
 * @see {@link inputOtpClassName} Gives the classes of the InputOtp.
 */
export function inputOtpSlotClassName(state: InputStateType): string {
    return cn(
        "flex h-full w-(--slot) items-center justify-center rounded-md border bg-background font-medium text-foreground tabular-nums transition-[color,background-color,border-color,box-shadow] peer-aria-invalid:border-danger peer-focus-visible:data-current:border-primary peer-focus-visible:data-current:ring-3 peer-focus-visible:data-current:ring-ring peer-focus-visible:data-current:outline-hidden peer-aria-invalid:data-current:border-danger peer-aria-invalid:data-current:ring-danger-light",
        slotStateClasses[state],
    );
}
