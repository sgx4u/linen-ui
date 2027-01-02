/**
 * The Parts of the styled TreeItem: one item of a TreeView, its row and the items
 * inside it.
 */

import {
    Children,
    createContext,
    isValidElement,
    useContext,
    useId,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "linen-ui";
import { fromServer } from "linen-ui/react";
import {
    treeArrowClassName,
    treeGroupClassName,
    treeItemClassName,
    treeItemPartClassName,
    treeRowClassName,
} from "../core/tree-item-definition.js";
import { TreeContext } from "./tree-view.js";

/** The Props of a `TreeItem`, and every other one of an `li`. */
export type TreeItemPropsType = Omit<
    ComponentPropsWithRef<"li">,
    | "role"
    | "value"
    | "tabIndex"
    | "aria-labelledby"
    | "aria-expanded"
    | "aria-selected"
    | "aria-disabled"
> & {
    /**
     * The value of the item, different from every other in the tree. Left out,
     * it is an id of its own.
     */
    readonly value?: string | undefined;
    /**
     * Whether the item cannot be chosen or opened.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/**
 * The Props of a `TreeItemTrigger`, and every other one of a `div`. The children
 * are the label, which names the item.
 */
export type TreeItemTriggerPropsType = ComponentPropsWithRef<"div"> & {
    /** A picture before the label, which is no part of the name. */
    readonly icon?: ReactNode;
};

/** The Props of a `TreeItemContent`: those of a `ul`. */
export type TreeItemContentPropsType = Omit<
    ComponentPropsWithRef<"ul">,
    "role"
>;

/** What a tree item shares with its Parts. */
type TreeItemSharedType = {
    /** The value of the item. */
    readonly value: string;
    /** The id of the label, which names the item. */
    readonly labelId: string;
    /** Whether there are items inside it. */
    readonly holdsItems: boolean;
    /** Whether the items inside it are shown. */
    readonly open: boolean;
    /** Whether it cannot be chosen or opened. */
    readonly off: boolean;
    /** Chooses the item. */
    readonly choose: () => void;
    /** Opens the item, or closes it. */
    readonly toggle: () => void;
};

const TreeItemContext = createContext<TreeItemSharedType | null>(null);

/**
 * Gives what the item around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `TreeItem`.
 */
function useTreeItem(part: string): TreeItemSharedType {
    const item = useContext(TreeItemContext);
    if (item === null) {
        throw new Error(`${part} must be inside a TreeItem.`);
    }

    return item;
}

/** Tells whether a `TreeItemContent` with something in it is among these. */
function holdsContent(children: ReactNode): boolean {
    return Children.toArray(children).some(
        (child) =>
            isValidElement<TreeItemContentPropsType>(child) &&
            fromServer(child.type) === TreeItemContent &&
            Children.toArray(child.props.children).length > 0,
    );
}

/**
 * Holds one item of a TreeView. A `TreeItemTrigger` has to be its first child,
 * and a `TreeItemContent` a direct child, which gives the item its arrow.
 *
 * @throws {Error} When it is not inside a `TreeView`.
 * @example
 * <TreeItem value="src">
 *     <TreeItemTrigger>src</TreeItemTrigger>
 *     <TreeItemContent>
 *         <TreeItem value="main">
 *             <TreeItemTrigger>main.ts</TreeItemTrigger>
 *         </TreeItem>
 *     </TreeItemContent>
 * </TreeItem>
 * @see TreeItemModule, the whole of it from a few Props.
 */
export function TreeItem({
    value: valueProp,
    disabled = false,
    className,
    children,
    ...props
}: TreeItemPropsType): ReactElement {
    const tree = useContext(TreeContext);
    const labelId = useId();
    if (tree === null) {
        throw new Error("TreeItem must be inside a TreeView.");
    }

    const value = valueProp ?? labelId;
    const holdsItems = holdsContent(children);
    const open = holdsItems && tree.expanded.includes(value);
    const off = disabled || tree.disabled;

    return (
        <TreeItemContext
            value={{
                value,
                labelId,
                holdsItems,
                open,
                off,
                choose() {
                    tree.choose(value);
                },
                toggle() {
                    tree.toggle(value);
                },
            }}
        >
            <li
                {...props}
                // Last, because the TreeView finds its items by it.
                data-slot="tree-item"
                role="treeitem"
                data-value={value}
                aria-labelledby={labelId}
                aria-expanded={holdsItems ? open : undefined}
                // One that is checked, as in a TreeSelect, is not selected as well.
                aria-selected={
                    props["aria-checked"] === undefined
                        ? tree.value.includes(value)
                        : undefined
                }
                aria-disabled={off || undefined}
                tabIndex={-1}
                className={cn(treeItemClassName(), className)}
            >
                {children}
            </li>
        </TreeItemContext>
    );
}

/**
 * Renders the row of an item: the arrow, the icon and the label. A press on the
 * row chooses the item, and opens or closes one that holds more. A press on the
 * arrow only opens or closes it. Your `onClick` runs first, and its
 * `preventDefault` leaves the item as it is.
 *
 * @throws {Error} When it is not inside a `TreeItem`.
 * @example
 * <TreeItemTrigger icon={<Folder />}>src</TreeItemTrigger>
 * @see {@link TreeItemContent}
 */
export function TreeItemTrigger({
    icon,
    onClick,
    className,
    children,
    ...props
}: TreeItemTriggerPropsType): ReactElement {
    const item = useTreeItem("TreeItemTrigger");

    return (
        <div
            {...props}
            // Last, because the TreeView finds the row by it.
            data-slot="tree-item-trigger"
            className={cn(treeRowClassName(), className)}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented || item.off) return;

                item.choose();
                if (item.holdsItems) item.toggle();
            }}
        >
            {item.holdsItems && (
                <ChevronRight
                    data-slot="tree-item-arrow"
                    className={treeArrowClassName()}
                    aria-hidden="true"
                    onClick={(event) => {
                        event.stopPropagation();
                        if (!item.off) item.toggle();
                    }}
                />
            )}
            {icon}
            <span
                data-slot="tree-item-label"
                id={item.labelId}
                className={treeItemPartClassName("label")}
            >
                {children}
            </span>
        </div>
    );
}

/**
 * Renders the items inside another, while it is open.
 *
 * @throws {Error} When it is not inside a `TreeItem`.
 * @example
 * <TreeItemContent>
 *     <TreeItem value="main">
 *         <TreeItemTrigger>main.ts</TreeItemTrigger>
 *     </TreeItem>
 * </TreeItemContent>
 * @see {@link TreeItem}
 */
export function TreeItemContent({
    className,
    ...props
}: TreeItemContentPropsType): ReactElement | null {
    if (!useTreeItem("TreeItemContent").open) return null;

    return (
        <ul
            data-slot="tree-item-content"
            {...props}
            role="group"
            className={cn(treeGroupClassName(), className)}
        />
    );
}
