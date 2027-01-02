/**
 * The styled Textarea's Definition. It has the look of an Input.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    inputClassName,
    inputProps,
} from "../../input/core/input-definition.js";
import type {
    InputSizeType,
    InputStateType,
    InputVariantType,
} from "../../input/core/input-definition.js";

/** A value of the Textarea's `resize` Prop. */
export type TextareaResizeType = keyof typeof resizeClasses;

const resizeClasses = {
    none: "resize-none",
    vertical: "resize-y",
    auto: "field-sizing-content resize-none",
} as const;

const textareaClasses = {
    base: "block min-h-20",
    variants: { resize: resizeClasses },
};

/**
 * Keeps room for `--rows` lines in a field that grows with its text, because the
 * browser leaves out `rows` there. The rest is the space above and below of each
 * size and the two lines of the border.
 */
const textareaRowsClasses: Record<InputSizeType, string> = {
    xs: "min-h-[calc(var(--rows)*1lh+0.25rem+2px)]",
    sm: "min-h-[calc(var(--rows)*1lh+0.5rem+2px)]",
    md: "min-h-[calc(var(--rows)*1lh+1rem+2px)]",
    lg: "min-h-[calc(var(--rows)*1lh+1.25rem+2px)]",
    xl: "min-h-[calc(var(--rows)*1lh+1.5rem+2px)]",
};

/** The Props of the Textarea: the source of their values and defaults. */
export const textareaProps = {
    label: inputProps.label as typeof inputProps.label,
    name: inputProps.name as typeof inputProps.name,
    placeholder: inputProps.placeholder as typeof inputProps.placeholder,
    required: inputProps.required as typeof inputProps.required,
    disabled: inputProps.disabled as typeof inputProps.disabled,
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
    resize: {
        type: "enum",
        values: Object.keys(resizeClasses) as TextareaResizeType[],
        default: "auto",
    },
} as const;

/**
 * The Textarea: a field for several lines of text. A Label names it.
 */
export const textareaDefinition: ComponentDefinitionType<typeof textareaProps> =
    /* @__PURE__ */ defineComponent({
        name: "Textarea",
        description: "A field for several lines of text.",
        pattern: "static",
        parts: { root: { element: "textarea" } },
        props: textareaProps,
        classes: textareaClasses,
    });

/**
 * Gives the classes of a Textarea: those of an Input, and how it changes size.
 *
 * @example
 * textareaClassName({
 *     variant: "outline",
 *     size: "md",
 *     state: "none",
 *     resize: "auto",
 * });
 * @see {@link textareaDefinition} The Definition of the Textarea.
 */
export function textareaClassName(input: {
    /** The Variant to draw. */
    readonly variant: InputVariantType;
    /** The size to draw. */
    readonly size: InputSizeType;
    /** The state to draw. */
    readonly state: InputStateType;
    /** How the field changes size. */
    readonly resize: TextareaResizeType;
    /** Whether the field has a number of lines to start with, in `--rows`. */
    readonly hasRows?: boolean | undefined;
}): string {
    return cn(
        inputClassName(input),
        classNameOf(textareaClasses, { resize: input.resize }),
        // Any other field has the height of its `rows` from the browser.
        input.hasRows &&
            (input.resize === "auto"
                ? textareaRowsClasses[input.size]
                : "min-h-0"),
    );
}
