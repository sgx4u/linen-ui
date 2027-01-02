/**
 * The styled TextFormat's Definition. Each format is one
 * inline element, and the classes set its look so the page does not
 * depend on a reset.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the TextFormat's `as` Prop: the format of the words. */
export type TextFormatKindType = keyof typeof formatClasses;

/** The tag name of an inline element a format is drawn as. */
export type TextFormatElementType = (typeof formatElements)[TextFormatKindType];

// Sizes follow the words around them. `static` undoes the shift Tailwind's
// preflight gives `sub` and `sup`, which `align-*` would add to.
const formatClasses = {
    bold: "font-bold",
    italic: "italic",
    underline: "underline",
    strikethrough: "line-through",
    strong: "font-semibold",
    mark: "rounded-md bg-tone-6-light px-0.5 text-foreground",
    small: "text-[0.875em]",
    subscript: "static align-sub text-[0.75em]",
    superscript: "static align-super text-[0.75em]",
    delete: "line-through",
    insert: "underline",
    emphasis: "italic",
} as const;

const formatElements = {
    bold: "b",
    italic: "i",
    underline: "u",
    strikethrough: "s",
    strong: "strong",
    mark: "mark",
    small: "small",
    subscript: "sub",
    superscript: "sup",
    delete: "del",
    insert: "ins",
    emphasis: "em",
} as const;

const textFormatClasses = { variants: { as: formatClasses } };

/** The Props of the TextFormat: the source of their values and defaults. */
export const textFormatProps = {
    text: { type: "text" },
    as: {
        type: "enum",
        values: Object.keys(formatClasses) as TextFormatKindType[],
        default: "bold",
    },
} as const;

/**
 * The TextFormat: marks a few words inside a line as bold, italic, a mark and
 * so on.
 */
export const textFormatDefinition: ComponentDefinitionType<
    typeof textFormatProps
> = /* @__PURE__ */ defineComponent({
    name: "TextFormat",
    description: "Marks a few words inside a line: bold, italic, a mark, and so on.",
    pattern: "static",
    parts: {
        root: { element: "span" },
    },
    children: [],
    props: textFormatProps,
    classes: textFormatClasses,
});

/**
 * Gives the inline element that one format is drawn as.
 *
 * @example
 * textFormatElement("subscript"); // "sub"
 * @see {@link textFormatDefinition} The Definition of the TextFormat.
 * @see {@link textFormatClassName} Gives the classes of one format.
 */
export function textFormatElement(
    kind: TextFormatKindType,
): TextFormatElementType {
    return formatElements[kind];
}

/**
 * Gives the classes of one format.
 *
 * The classes set the look, so the format shows even where a CSS reset strips
 * the element's own style.
 *
 * @example
 * textFormatClassName("mark");
 * @see {@link textFormatDefinition} The Definition of the TextFormat.
 * @see {@link textFormatElement} Gives the element of one format.
 */
export function textFormatClassName(kind: TextFormatKindType): string {
    return classNameOf(textFormatClasses, { as: kind });
}
