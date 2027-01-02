/**
 * One item of a TreeViewModule. A TreeItem Node in a Page document renders
 * through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    TreeItemContent,
    TreeItem,
    TreeItemTrigger,
    type TreeItemContentPropsType,
    type TreeItemPropsType,
    type TreeItemTriggerPropsType,
} from "../../../elements/tree-view/react/tree-item.js";

/** The Props of a `TreeItemModule`: those of `TreeItem`, its label and icon. */
export type TreeItemModulePropsType = TreeItemPropsType & {
    /**
     * What the item shows, and its accessible name. As words it is also the value
     * of the item when there is no `value`.
     */
    readonly label: ReactNode;
    /** A picture before the label. */
    readonly icon?: ReactNode;
    /** More Props for the row of the item. */
    readonly triggerProps?: TreeItemTriggerPropsType | undefined;
    /** More Props for the box of the items inside it. */
    readonly contentProps?: TreeItemContentPropsType | undefined;
};

/**
 * Renders one item of a TreeView, and the items inside it while it is open. The
 * children are those items, each a `TreeItem`.
 *
 * @throws {Error} When it is not inside a `TreeView`.
 * @example
 * <TreeItemModule value="readme" label="README.md" />
 * @see {@link TreeItem} Composes the Parts by hand.
 * @see TreeView, the tree the items are in.
 */
export function TreeItemModule({
    label,
    icon,
    triggerProps,
    contentProps,
    value = typeof label === "string" ? label : undefined,
    children,
    ...root
}: TreeItemModulePropsType): ReactElement {
    return (
        <TreeItem {...root} value={value}>
            <TreeItemTrigger icon={icon} {...triggerProps}>
                {label}
            </TreeItemTrigger>
            <TreeItemContent {...contentProps}>{children}</TreeItemContent>
        </TreeItem>
    );
}
