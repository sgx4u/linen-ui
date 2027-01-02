/**
 * The Mention's Definition: a list of options at the caret of a text field,
 * offered while a word after a trigger character is typed.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const mentionClasses = {
    // It follows the caret, so it has its own width and not that of a field.
    base: "w-64 min-w-0",
};

/** The Props of the Mention: the source of their values and defaults. */
export const mentionProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    character: { type: "text", default: "@" },
    name: { type: "text" },
    placeholder: { type: "text" },
    defaultValue: { type: "text" },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The Mention: it wraps a text field and offers options at the caret. In a Page
 * document it is a text field of its own.
 */
export const mentionDefinition: ComponentDefinitionType<typeof mentionProps> =
    /* @__PURE__ */ defineComponent({
        name: "Mention",
        description: "A text field that offers options after a character such as @.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            list: { element: "div", role: "listbox" },
            option: { element: "div", role: "option" },
        },
        children: [],
        props: mentionProps,
        nameProp: "label",
        classes: mentionClasses,
    });

/**
 * Gives the classes the layer with the options adds to those of the Select's
 * layer.
 *
 * @example
 * mentionClassName();
 * @see {@link mentionDefinition} The Definition of the Mention.
 */
export function mentionClassName(): string {
    return classNameOf(mentionClasses);
}
