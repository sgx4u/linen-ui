/**
 * The styled TreeView's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const treeViewClasses = {
    base: "m-0 flex w-full list-none flex-col gap-0.5 rounded-md ps-0 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

/** The Props of the TreeView: the source of their values and defaults. */
export const treeViewProps = {
    label: { type: "text", required: true },
    defaultValue: { type: "text-list", default: [] },
    defaultExpanded: { type: "text-list", default: [] },
    multiple: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The TreeView: a list whose items open to show the items inside them, such as
 * files in folders.
 */
export const treeViewDefinition: ComponentDefinitionType<typeof treeViewProps> =
    /* @__PURE__ */ defineComponent({
        name: "TreeView",
        description: "A list whose items hold more items.",
        pattern: "static",
        parts: {
            root: { element: "ul", role: "tree", nameRequired: true },
            item: { element: "li", role: "treeitem" },
        },
        children: ["TreeItem"],
        props: treeViewProps,
        classes: treeViewClasses,
    });

/**
 * Gives the classes of the `ul` of a TreeView.
 *
 * @example
 * treeViewClassName();
 * @see {@link treeViewDefinition} The Definition of the TreeView.
 */
export function treeViewClassName(): string {
    return classNameOf(treeViewClasses);
}
