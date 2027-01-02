/**
 * The JsonViewer's Definition: a TreeView of a value, in the colors and the font
 * of the CodeBlock. The tree and its rows have the classes of their own
 * Definitions, so the ones here are those of what a JsonViewer adds.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const partClasses = {
    box: "rounded-xl border",
    // Over the rules of the code theme, which pad and clip the box.
    tree: "rounded-xl p-1 text-sm",
    list: "text-inherit",
    // A long value wraps and can be selected.
    row: "min-h-5.5 items-start py-px leading-5 select-text [&>[data-slot=tree-item-arrow]]:-mt-0.5 [&>[data-slot=tree-item-label]]:min-w-0 [&>[data-slot=tree-item-label]]:flex-1 [&>[data-slot=tree-item-label]]:wrap-anywhere [&>[data-slot=tree-item-label]]:whitespace-pre-wrap",
    // As wide as the space an arrow takes, so the keys of leaves line up.
    spacer: "w-2 shrink-0",
    // Shown for the row under the pointer or with focus, and then reachable
    // with the Tab key. The browser looks for the next stop after the row has
    // lost focus, so they are hidden a moment later.
    actions: "invisible order-last -my-1 flex shrink-0 transition-[visibility] delay-100 duration-0 focus-within:visible focus-within:delay-0 [[role=treeitem]:focus>div>&]:visible [[role=treeitem]:focus>div>&]:delay-0 [div:focus-within>&]:visible [div:focus-within>&]:delay-0 [div:hover>&]:visible [div:hover>&]:delay-0",
    more: "order-last -my-1 flex shrink-0",
    muted: "code-comment",
} as const;

/** A piece of a JsonViewer. */
export type JsonViewerPartType = keyof typeof partClasses;

/** The Props of the JsonViewer: the source of their values and defaults. */
export const jsonViewerProps = {
    json: { type: "text", required: true },
    label: { type: "text", default: "JSON" },
    defaultExpandedDepth: { type: "number", default: 1 },
} as const;

/**
 * The JsonViewer: a value as a tree that opens and closes.
 */
export const jsonViewerDefinition: ComponentDefinitionType<
    typeof jsonViewerProps
> = /* @__PURE__ */ defineComponent({
    name: "JsonViewer",
    description: "JSON as a tree that opens and closes.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: [],
    props: jsonViewerProps,
    classes: { base: "" },
});

/**
 * Gives the classes of a piece of a JsonViewer.
 *
 * @example
 * jsonViewerPartClassName("row");
 * @see {@link jsonViewerDefinition} The Definition of the JsonViewer.
 */
export function jsonViewerPartClassName(part: JsonViewerPartType): string {
    return partClasses[part];
}
