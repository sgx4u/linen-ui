/**
 * The MaskInput's Definition: an InputGroup with a field that takes a shape.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";

/** The Props of the MaskInput: the source of their values and defaults. */
export const maskInputProps = {
    mask: { type: "text", format: "mask", required: true },
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    defaultValue: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The MaskInput: a field that puts what is typed into a shape.
 */
export const maskInputDefinition: ComponentDefinitionType<
    typeof maskInputProps
> = /* @__PURE__ */ defineComponent({
    name: "MaskInput",
    description: "A field that puts what is typed into a shape.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        input: { element: "input", nameRequired: true },
    },
    children: [],
    props: maskInputProps,
    nameProp: "label",
    classes: { base: "" },
});
