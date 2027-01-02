/**
 * The PhoneInput's Definition: an InputGroup with a country button and a field
 * for the number. What is in it has the classes of its own Definition.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputSizeType } from "../../../elements/input/core/input-definition.js";

// A button as high as fits inside a group of each size.
const buttonSizes = {
    xs: "xs",
    sm: "xs",
    md: "sm",
    lg: "md",
    xl: "lg",
} as const;

const partClasses = {
    input: "tabular-nums",
    button: "gap-1 px-1.5 font-medium text-foreground disabled:opacity-100",
    code: "text-muted-foreground tabular-nums",
    content: "w-72 max-w-[calc(100vw-1rem)] overflow-hidden p-0",
    command: "rounded-none border-0 bg-transparent shadow-none",
    flag: "shrink-0",
    name: "min-w-0 flex-1 truncate",
    check: "size-4 shrink-0",
} as const;

/** A piece of a PhoneInput. */
export type PhoneInputPartType = keyof typeof partClasses;

/** The Props of the PhoneInput: the source of their values and defaults. */
export const phoneInputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    defaultValue: { type: "text", default: "" },
    defaultCountry: { type: "text", default: "US" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The PhoneInput: a field for a telephone number with its country.
 */
export const phoneInputDefinition: ComponentDefinitionType<
    typeof phoneInputProps
> = /* @__PURE__ */ defineComponent({
    name: "PhoneInput",
    description: "A field for a telephone number with its country.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        button: { element: "button", nameRequired: true },
        input: { element: "input", role: "textbox", nameRequired: true },
    },
    children: [],
    props: phoneInputProps,
    nameProp: "label",
    classes: { base: "" },
});

/**
 * Gives the size of the country Button in a PhoneInput of one size.
 *
 * @example
 * phoneInputButtonSize("md"); // "sm"
 */
export function phoneInputButtonSize(
    size: InputSizeType,
): (typeof buttonSizes)[InputSizeType] {
    return buttonSizes[size];
}

/**
 * Gives the classes of a piece of a PhoneInput.
 *
 * @example
 * phoneInputPartClassName("input");
 * @see {@link phoneInputDefinition} The Definition of the PhoneInput.
 */
export function phoneInputPartClassName(part: PhoneInputPartType): string {
    return partClasses[part];
}
