/**
 * The module of the TreeView: its Parts, arranged from a tree of items. A
 * TreeView Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    TreeView,
    type TreeViewPropsType,
} from "../../../elements/tree-view/react/tree-view.js";
import {
    TreeItemModule,
    type TreeItemModulePropsType,
} from "./tree-item-module.js";

/** One item of a `TreeViewModule`: the Props of a `TreeItemModule`. */
export type TreeViewModuleItemType = Omit<
    TreeItemModulePropsType,
    "children" | "value"
> & {
    /** The value of the item, different from every other in the tree. */
    readonly value: string;
    /** The items inside it, in order. */
    readonly items?: readonly TreeViewModuleItemType[] | undefined;
};

/** The Props of a `TreeViewModule`: those of a `TreeView`, and its items. */
export type TreeViewModulePropsType = TreeViewPropsType & {
    /** The items at the top, in order. `children` come after them. */
    readonly items?: readonly TreeViewModuleItemType[] | undefined;
};

/** Draws items, and the items inside each of them. */
function draw(items: readonly TreeViewModuleItemType[]): ReactElement[] {
    return items.map(({ items: inside, ...item }) => (
        <TreeItemModule key={item.value} {...item}>
            {inside === undefined ? undefined : draw(inside)}
        </TreeItemModule>
    ));
}

/**
 * Renders a whole TreeView from a list, whose items hold lists of their own.
 *
 * @example
 * <TreeViewModule
 *     label="Files"
 *     items={[
 *         {
 *             value: "src",
 *             label: "src",
 *             items: [{ value: "main", label: "main.ts" }],
 *         },
 *         { value: "readme", label: "README.md" },
 *     ]}
 * />
 * @see TreeView, to compose the Parts by hand.
 */
export function TreeViewModule({
    items = [],
    children,
    ...props
}: TreeViewModulePropsType): ReactElement {
    return (
        <TreeView {...props}>
            {draw(items)}
            {children}
        </TreeView>
    );
}
