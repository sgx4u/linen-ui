/**
 * The TagsInput's Definition: an InputGroup whose field has its tags before it
 * and wraps with them. A tag has the classes of a Badge.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputSizeType } from "../../../elements/input/core/input-definition.js";

// The space around the tags leaves a box as high as an Input of the size.
const sizeClasses = {
    xs: "p-0.5",
    sm: "p-0.75",
    md: "p-1.25",
    lg: "p-1.75",
    xl: "p-2.25",
} as const;

// A tag and the field are as high as each other, so the rows line up.
const rowClasses = {
    xs: "h-5 min-h-5",
    sm: "h-6 min-h-6",
    md: "h-7 min-h-7",
    lg: "h-8 min-h-8",
    xl: "h-9 min-h-9",
} as const;

// The words of a tag are smaller than those of the field.
const tagTextClasses = {
    xs: "text-xs",
    sm: "text-xs",
    md: "text-xs",
    lg: "text-sm",
    xl: "text-sm",
} as const;

const partClasses = {
    list: "contents",
    item: "order-1 flex max-w-full min-w-0",
    tag: "gap-0 py-0 ps-2 pe-0 has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-1 has-[button:focus-visible]:outline-primary",
    words: "min-w-0 truncate",
    remove: "flex h-full min-w-6 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 outline-none hover:opacity-100 focus-visible:opacity-100 disabled:cursor-not-allowed",
    plain: "pe-2",
    field: "min-h-0 min-w-16 flex-1 px-1.5 py-0",
    error: "mt-1.5 text-sm text-danger-dark",
} as const;

/** A piece of a TagsInput. */
export type TagsInputPartType = keyof typeof partClasses;

const tagsInputClasses = {
    base: "cursor-text gap-1",
    variants: { size: sizeClasses },
};

/** The Props of the TagsInput: the source of their values and defaults. */
export const tagsInputProps = {
    label: { type: "text", required: true },
    name: { type: "text" },
    placeholder: { type: "text" },
    options: { type: "text-list" },
    defaultValue: { type: "text-list", default: [] as readonly string[] },
    delimiters: {
        type: "text-list",
        default: ["Enter", ","] as readonly string[],
    },
    max: { type: "number" },
    allowDuplicates: { type: "boolean", default: false },
    onlyOptions: { type: "boolean", default: false },
    addOnBlur: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The TagsInput: a field that holds tags.
 */
export const tagsInputDefinition: ComponentDefinitionType<
    typeof tagsInputProps
> = /* @__PURE__ */ defineComponent({
    name: "TagsInput",
    description: "A field that holds tags.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group" },
        input: { element: "input", nameRequired: true },
        tag: { element: "li" },
        remove: { element: "button", nameRequired: true },
    },
    children: [],
    props: tagsInputProps,
    nameProp: "label",
    classes: tagsInputClasses,
});

/**
 * Gives the classes a TagsInput of one size adds to those of an InputGroup.
 *
 * @example
 * tagsInputClassName("md");
 * @see {@link tagsInputPartClassName} Gives those of what is in it.
 */
export function tagsInputClassName(size: InputSizeType): string {
    return classNameOf(tagsInputClasses, { size });
}

/**
 * Gives the height of a tag and of the field beside it, for one size.
 *
 * @example
 * tagsInputRowClassName("md"); // "h-7 min-h-7"
 * @see {@link tagsInputTagClassName} Gives those of a tag alone.
 */
export function tagsInputRowClassName(size: InputSizeType): string {
    return rowClasses[size];
}

/**
 * Gives the height of a tag and the size of its words, for one size.
 *
 * @example
 * tagsInputTagClassName("md"); // "h-7 min-h-7 text-xs"
 */
export function tagsInputTagClassName(size: InputSizeType): string {
    return `${rowClasses[size]} ${tagTextClasses[size]}`;
}

/**
 * Gives the classes of a piece of a TagsInput.
 *
 * @example
 * tagsInputPartClassName("remove");
 * @see {@link tagsInputClassName} Gives those of the box around them.
 */
export function tagsInputPartClassName(part: TagsInputPartType): string {
    return partClasses[part];
}
