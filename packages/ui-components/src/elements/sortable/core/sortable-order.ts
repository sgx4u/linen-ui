/** The order of the items of one or more sortable lists. */

import { moveItem } from "@sgx4u/array";

/** The values of the items of each list, by the name of the list. */
export type SortableValuesType = Readonly<Record<string, readonly string[]>>;

/** Which item goes where. */
export type SortableMoveType = {
    /** The values of every list before the move. */
    readonly values: SortableValuesType;
    /** The item that moves. */
    readonly value: string;
    /** The list it goes to. */
    readonly list: string;
    /**
     * Its place among the items of that list that are not fixed, from 0. A
     * place past the end is the end.
     */
    readonly index: number;
    /** The items that keep their place, whatever moves around them. */
    readonly fixed: ReadonlySet<string>;
};

/**
 * Gives the name of the list that holds a value.
 *
 * @returns The name, or `undefined` when no list holds it.
 * @example
 * listOf({ todo: ["a"], done: [] }, "a"); // "todo"
 * @see {@link moveSortableItem} Moves an item.
 */
export function listOf(
    values: SortableValuesType,
    value: string,
): string | undefined {
    return Object.keys(values).find((list) => values[list]?.includes(value));
}

/**
 * Gives the values of every list after one item moved.
 *
 * Fixed items stay at the index they have in their list, and the others fill the
 * places around them. A list that did not change is the same array.
 *
 * @example
 * moveSortableItem({
 *     values: { todo: ["a", "b"], done: [] },
 *     value: "a",
 *     list: "done",
 *     index: 0,
 *     fixed: new Set(),
 * }); // { todo: ["b"], done: ["a"] }
 * @see {@link listOf} Gives the list of a value.
 */
export function moveSortableItem({
    values,
    value,
    list,
    index,
    fixed,
}: SortableMoveType): SortableValuesType {
    const source = listOf(values, value);
    if (source === undefined) return values;
    /** The items of a list that can move. */
    const movableOf = (name: string): string[] =>
        (values[name] ?? []).filter((one) => !fixed.has(one));
    /** Puts the fixed items of a list back at their places. */
    const merge = (name: string, movable: readonly string[]): string[] => {
        const merged = [...movable];
        (values[name] ?? []).forEach((one, at) => {
            if (fixed.has(one)) merged.splice(at, 0, one);
        });

        return merged;
    };

    const target = movableOf(list);
    const to = Math.max(
        0,
        Math.min(index, target.length - (source === list ? 1 : 0)),
    );
    if (source === list) {
        const from = target.indexOf(value);
        if (from === to) return values;

        return {
            ...values,
            [list]: merge(list, moveItem({ array: target, from, to })),
        };
    }

    target.splice(to, 0, value);

    return {
        ...values,
        [source]: merge(
            source,
            movableOf(source).filter((one) => one !== value),
        ),
        [list]: merge(list, target),
    };
}
