/** The logic of the TreeSelect over a tree of items, free of any framework. */

import { filterTree, findTreePath, flattenTree } from "@sgx4u/array";

/** One item of a tree, and the items inside it. */
export type TreeNodeType<Item> = {
    /** The value, different from every other in the tree. */
    readonly value: string;
    /** The words the item shows, and what is searched and typed. */
    readonly label: string;
    /**
     * Whether it cannot be chosen, with everything inside it.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** The items inside it. */
    readonly children?: readonly Item[] | undefined;
};

/** Whether an item is checked: all, none or some of it. */
export type CheckStateType = boolean | "mixed";

/**
 * Gives the values of the items with no items inside them. With `enabledOnly`
 * a disabled item and everything inside it is left out.
 *
 * @example
 * leafValues(group); // ["button", "input"]
 */
export function leafValues<Item extends TreeNodeType<Item>>(
    item: Item,
    enabledOnly = false,
): readonly string[] {
    if (enabledOnly && item.disabled === true) return [];
    if (item.children === undefined || item.children.length === 0) {
        return [item.value];
    }

    return item.children.flatMap((child) => leafValues(child, enabledOnly));
}

/**
 * Says how much of an item is chosen, by its leaves. A disabled leaf that is
 * not chosen does not count, because it cannot be.
 *
 * @example
 * checkStateOf(group, new Set(["button"])); // "mixed"
 */
export function checkStateOf<Item extends TreeNodeType<Item>>(
    item: Item,
    chosen: ReadonlySet<string>,
): CheckStateType {
    const enabled = new Set(leafValues(item, true));
    const leaves = leafValues(item).filter(
        (value) => enabled.has(value) || chosen.has(value),
    );
    const count = leaves.filter((value) => chosen.has(value)).length;

    return count === 0 ? false : count === leaves.length || "mixed";
}

/**
 * Turns every enabled leaf of an item on, or off when all of them are on.
 *
 * @returns The new chosen values, in the order they were chosen, or `chosen` itself
 * when the item has no enabled leaf.
 * @example
 * toggleLeaves(group, ["card"]); // ["card", "button", "input"]
 */
export function toggleLeaves<Item extends TreeNodeType<Item>>(
    item: Item,
    chosen: readonly string[],
): readonly string[] {
    const leaves = leafValues(item, true);
    if (leaves.length === 0) return chosen;
    if (leaves.every((value) => chosen.includes(value))) {
        return chosen.filter((value) => !leaves.includes(value));
    }

    return [...chosen, ...leaves.filter((value) => !chosen.includes(value))];
}

/**
 * Gives the values of the items around any of these, so that they are shown.
 *
 * @example
 * ancestorsOf(items, ["button"]); // ["forms"]
 */
export function ancestorsOf<Item extends TreeNodeType<Item>>(
    items: readonly Item[],
    values: readonly string[],
): readonly string[] {
    return values.flatMap(
        (value) =>
            findTreePath<Item>({
                array: items,
                predicate: (item) => item.value === value,
                childrenKey: "children",
            })
                ?.slice(0, -1)
                .map((item) => item.value) ?? [],
    );
}

/**
 * Keeps the items whose label holds the query, whatever its case, and the items
 * around them. An item that matches keeps everything inside it.
 *
 * @returns The items to show, and the values of those that have to be open.
 * @example
 * searchTree(items, "but"); // { items: [forms], open: ["forms"] }
 */
export function searchTree<Item extends TreeNodeType<Item>>(
    items: readonly Item[],
    query: string,
): { readonly items: readonly Item[]; readonly open: readonly string[] } {
    const words = query.trim().toLocaleLowerCase();
    const search = {
        array: items,
        predicate: (item: Item) =>
            item.label.toLocaleLowerCase().includes(words),
    };
    // Only what leads to a match has items here, so those are what to open.
    const paths = flattenTree(filterTree(search));

    return {
        items: filterTree({ ...search, keepDescendants: true }),
        open: paths
            .filter((item) => (item.children as readonly Item[]).length > 0)
            .map((item) => item.value),
    };
}
