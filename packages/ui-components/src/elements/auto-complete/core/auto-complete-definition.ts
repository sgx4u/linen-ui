/**
 * The styled AutoComplete's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../input/core/input-definition.js";

const autoCompleteClasses = {
    base: "relative w-full",
};

/** The Props of the AutoComplete: the source of their values and defaults. */
export const autoCompleteProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    defaultValue: { type: "text", default: "" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The AutoComplete: a text field with a list of the options that fit what is
 * typed.
 */
export const autoCompleteDefinition: ComponentDefinitionType<
    typeof autoCompleteProps
> = /* @__PURE__ */ defineComponent({
    name: "AutoComplete",
    description: "A text field that offers words that fit.",
    pattern: "static",
    parts: {
        root: { element: "input", role: "combobox", nameRequired: true },
        list: { element: "div", role: "listbox" },
    },
    props: autoCompleteProps,
    classes: autoCompleteClasses,
});

/**
 * Gives the classes of the box around the field of an AutoComplete.
 *
 * @example
 * autoCompleteClassName();
 * @see {@link autoCompleteDefinition} The Definition of the AutoComplete.
 */
export function autoCompleteClassName(): string {
    return classNameOf(autoCompleteClasses);
}
