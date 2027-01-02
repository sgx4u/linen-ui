/**
 * The PasswordInput's Definition: an InputGroup with a password field, a button
 * that shows it, and a meter of its strength.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputSizeType } from "../../../elements/input/core/input-definition.js";

/** A piece of a PasswordInput. */
export type PasswordInputPartType = keyof typeof partClasses;
/** A score of `getPasswordStrength` of `@sgx4u/security`. */
export type PasswordScoreType = 0 | 1 | 2 | 3 | 4;

/** What the meter shows for a score. */
export type PasswordStrengthLookType = {
    /** Which word of the labels it is. */
    readonly word: "weak" | "fair" | "good" | "strong";
    /** How many of the four bars are filled. */
    readonly bars: number;
    /** The color of those bars. */
    readonly color: string;
};

const partClasses = {
    root: "flex w-full min-w-0 flex-col gap-2",
    caps: "text-muted-foreground",
    meter: "flex items-center gap-2",
    bars: "grid flex-1 grid-cols-4 gap-1",
    bar: "h-1.5 rounded-full bg-muted transition-colors duration-normal motion-reduce:transition-none forced-colors:border",
    word: "min-w-14 text-end text-xs font-medium text-muted-foreground",
} as const;

/** How a button beside the field looks at one size. */
export type PasswordInputButtonType = {
    /** The size of the Button. */
    readonly size: "icon-xs" | "icon-sm" | "icon" | "icon-lg";
    /** More classes of the Button. */
    readonly button: string;
    /** The classes of the addon it is in. */
    readonly place: string;
};

/** The size and the space of the button beside the field, for each size. */
export const passwordInputButtons: Readonly<
    Record<InputSizeType, PasswordInputButtonType>
> = {
    xs: { size: "icon-xs", button: "size-6", place: "pe-px" },
    sm: { size: "icon-xs", button: "", place: "pe-0.5" },
    md: { size: "icon-sm", button: "", place: "pe-1" },
    lg: { size: "icon", button: "", place: "pe-1" },
    xl: { size: "icon-lg", button: "", place: "pe-1" },
};

/** The word and the color of each score. An empty field has no score. */
export const passwordStrengthLooks: Readonly<
    Record<PasswordScoreType, PasswordStrengthLookType>
> = {
    0: { word: "weak", bars: 1, color: "bg-danger" },
    1: { word: "weak", bars: 1, color: "bg-danger" },
    2: { word: "fair", bars: 2, color: "bg-warn" },
    3: { word: "good", bars: 3, color: "bg-primary" },
    4: { word: "strong", bars: 4, color: "bg-success" },
};

/** The Props of the PasswordInput: the source of their values and defaults. */
export const passwordInputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    autoComplete: { type: "text", default: "current-password" },
    strength: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The PasswordInput: a password field that can be shown.
 */
export const passwordInputDefinition: ComponentDefinitionType<
    typeof passwordInputProps
> = /* @__PURE__ */ defineComponent({
    name: "PasswordInput",
    description: "A password field that can be shown, with its strength.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        input: { element: "input", nameRequired: true },
        button: { element: "button", role: "button", nameRequired: true },
    },
    children: [],
    props: passwordInputProps,
    nameProp: "label",
    classes: { base: "" },
});

/**
 * Gives the classes of one piece of a PasswordInput.
 *
 * @example
 * passwordInputPartClassName("bar");
 * @see {@link passwordInputDefinition} The Definition of the PasswordInput.
 */
export function passwordInputPartClassName(
    part: PasswordInputPartType,
): string {
    return partClasses[part];
}
