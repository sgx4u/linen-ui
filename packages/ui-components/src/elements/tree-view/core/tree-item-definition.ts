/**
 * The styled TreeItem's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const treeItemClasses = {
    base: "flex flex-col gap-0.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

const treeRowClasses = {
    // The arrow has 4px of its own around what is drawn, so with or without one the
    // row has 8px before what is seen first.
    base: "flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2 py-1 transition-colors select-none hover:bg-muted-accent [[aria-disabled=true]>&]:pointer-events-none [[aria-disabled=true]>&]:opacity-50 [[aria-expanded]>&]:ps-1 [[aria-selected=true]>&]:bg-muted-light forced-colors:[[aria-selected=true]>&]:outline-2 forced-colors:[[aria-selected=true]>&]:-outline-offset-2",
};

const treeArrowClasses = {
    // Nearer to the words than an icon is.
    base: "-m-1 -me-2 box-content size-4 shrink-0 p-1 text-muted-foreground transition-transform motion-reduce:transition-none rtl:-scale-x-100 [[aria-expanded=true]>div>&]:rotate-90 rtl:[[aria-expanded=true]>div>&]:-rotate-90",
};

const treeGroupClasses = {
    // The line is under the middle of the arrow of its item, and the rows stay 5px
    // away from it.
    base: "m-0 ms-3 flex list-none flex-col gap-0.5 border-s ps-1.25",
};

const treeItemProps = {
    label: { type: "text", required: true },
    value: { type: "text" },
} as const;

/** The TreeItem: a label, and the items inside it. */
export const treeItemDefinition: ComponentDefinitionType<typeof treeItemProps> =
    /* @__PURE__ */ defineComponent({
        name: "TreeItem",
        description: "One item of a TreeView.",
        pattern: "static",
        parts: { root: { element: "li", role: "treeitem" } },
        children: ["TreeItem"],
        props: treeItemProps,
        classes: treeItemClasses,
    });

/**
 * Gives the classes of the `li` of one item.
 *
 * @example
 * treeItemClassName();
 * @see {@link treeItemDefinition} The Definition of the TreeItem.
 */
export function treeItemClassName(): string {
    return classNameOf(treeItemClasses);
}

/**
 * Gives the classes of the words of an item, which show whether it is chosen
 * or disabled.
 *
 * @example
 * treeRowClassName();
 * @see {@link treeItemDefinition} The Definition of the TreeItem.
 */
export function treeRowClassName(): string {
    return classNameOf(treeRowClasses);
}

/**
 * Gives the classes of the arrow of an item that holds more, which turns when
 * the item is open.
 *
 * @example
 * treeArrowClassName();
 * @see {@link treeItemDefinition} The Definition of the TreeItem.
 */
export function treeArrowClassName(): string {
    return classNameOf(treeArrowClasses);
}

/**
 * Gives the classes of the `ul` of the items inside another.
 *
 * @example
 * treeGroupClassName();
 * @see {@link treeItemDefinition} The Definition of the TreeItem.
 */
export function treeGroupClassName(): string {
    return classNameOf(treeGroupClasses);
}

const treeItemPartClasses = {
    label: "truncate",
} as const;

/** The name of a Part inside a tree item. */
export type TreeItemPartType = keyof typeof treeItemPartClasses;

/**
 * Gives the classes of one Part inside a tree item: the label.
 *
 * @example
 * treeItemPartClassName("label");
 * @see {@link treeItemDefinition} The Definition of the TreeItem.
 */
export function treeItemPartClassName(part: TreeItemPartType): string {
    return treeItemPartClasses[part];
}
