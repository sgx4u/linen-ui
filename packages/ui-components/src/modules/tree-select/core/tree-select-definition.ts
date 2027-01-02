/**
 * The TreeSelect's Definition: a button that looks like a Select, with a
 * TreeView in the layer it opens. What is in it has the classes of its own
 * Definition.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { inputProps } from "../../../elements/input/core/input-definition.js";

const partClasses = {
    // Only the open layer is a column, or the closed one would show.
    content: "flex-col overflow-hidden p-0 open:flex",
    search: "shrink-0 p-1 pb-0",
    region: "relative flex min-h-0 flex-col",
    scroll: "max-h-72 min-h-0 scroll-py-1 overflow-auto overscroll-contain p-1",
    empty: "py-6 text-center text-sm text-muted-foreground",
    row: "[&>[data-slot=tree-item-label]]:pe-2",
    // As large as a target has to be, around a box of 16px.
    box: "-m-1 flex shrink-0 p-1",
    check: "pointer-events-none",
    icon: "flex shrink-0 text-muted-foreground",
} as const;

/** A piece of a TreeSelect. */
export type TreeSelectPartType = keyof typeof partClasses;

/** The Props of the TreeSelect: the source of their values and defaults. */
export const treeSelectProps = {
    label: { type: "text", required: true },
    paths: { type: "text-list", required: true },
    name: { type: "text" },
    placeholder: { type: "text", default: "Choose" },
    defaultValue: { type: "text" },
    multiple: { type: "boolean", default: false },
    leafOnly: { type: "boolean", default: false },
    searchable: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    variant: inputProps.variant as typeof inputProps.variant,
    size: inputProps.size as typeof inputProps.size,
    state: inputProps.state as typeof inputProps.state,
} as const;

/**
 * The TreeSelect: chooses from items that hold more items. In a Page
 * document its items are paths, such as `Europe/France`.
 */
export const treeSelectDefinition: ComponentDefinitionType<
    typeof treeSelectProps
> = /* @__PURE__ */ defineComponent({
    name: "TreeSelect",
    description: "Chooses from options that hold more, written as Europe/France.",
    pattern: "static",
    parts: {
        root: { element: "button", role: "combobox", nameRequired: true },
        content: { element: "div", role: "dialog", nameRequired: true },
    },
    children: [],
    props: treeSelectProps,
    nameProp: "label",
    classes: { base: "" },
});

/**
 * Gives the classes of a piece of a TreeSelect.
 *
 * @example
 * treeSelectPartClassName("scroll");
 * @see {@link treeSelectDefinition} The Definition of the TreeSelect.
 */
export function treeSelectPartClassName(part: TreeSelectPartType): string {
    return partClasses[part];
}
