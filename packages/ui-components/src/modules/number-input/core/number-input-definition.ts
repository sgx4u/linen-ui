/**
 * The NumberInput's Definition: an InputGroup with the field of a number and
 * buttons that step it. The classes here place what is in it.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputSizeType } from "../../../elements/input/core/input-definition.js";

/** Where the buttons of a NumberInput are, in its `controls` Prop. */
export type NumberInputControlsType =
    (typeof numberInputProps.controls.values)[number];
/** A piece of a NumberInput. */
export type NumberInputPartType = keyof typeof partClasses;

const partClasses = {
    input: "tabular-nums",
    centered: "text-center",
    stack: "order-3 flex-col items-stretch gap-0 self-stretch border-s p-0",
    arrow: "h-auto min-h-0 w-7 flex-1 touch-manipulation rounded-none select-none",
    up: "rounded-se-[5px]",
    down: "rounded-ee-[5px]",
    button: "touch-manipulation select-none",
} as const;

/** How a button beside the field looks at one size. */
export type NumberInputButtonType = {
    /** The size of the Button. */
    readonly size: "icon-xs" | "icon-sm" | "icon" | "icon-lg";
    /** More classes of the Button. */
    readonly button: string;
    /** The classes of the addon it is in. */
    readonly place: string;
};

/** The size and the space of a button beside the field, for each size. */
export const numberInputButtons: Readonly<
    Record<InputSizeType, NumberInputButtonType>
> = {
    xs: { size: "icon-xs", button: "size-6", place: "px-px" },
    sm: { size: "icon-xs", button: "", place: "px-0.5" },
    md: { size: "icon-sm", button: "", place: "px-1" },
    lg: { size: "icon", button: "", place: "px-1" },
    xl: { size: "icon-lg", button: "", place: "px-1" },
};

/** The Props of the NumberInput: the source of their values and defaults. */
export const numberInputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    defaultValue: { type: "number" },
    min: { type: "number" },
    max: { type: "number" },
    step: { type: "number", default: 1 },
    largeStep: { type: "number" },
    locale: { type: "text", format: "locale", default: "en" },
    controls: {
        type: "enum",
        values: ["stacked", "split", "none"],
        default: "stacked",
    },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The NumberInput: a field for a number, with buttons to step it.
 */
export const numberInputDefinition: ComponentDefinitionType<
    typeof numberInputProps
> = /* @__PURE__ */ defineComponent({
    name: "NumberInput",
    description: "A field for a number, with buttons to step it.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        input: { element: "input", role: "spinbutton", nameRequired: true },
        button: { element: "button", role: "button", nameRequired: true },
    },
    children: [],
    props: numberInputProps,
    nameProp: "label",
    classes: { base: "" },
});

/**
 * Gives the classes that place one piece of a NumberInput.
 *
 * @example
 * numberInputPartClassName("stack");
 * @see {@link numberInputDefinition} The Definition of the NumberInput.
 */
export function numberInputPartClassName(part: NumberInputPartType): string {
    return partClasses[part];
}
