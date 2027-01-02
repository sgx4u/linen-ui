/**
 * The module of the TreeSelect: its items, from paths. A TreeSelect Node in a
 * Page document renders through it.
 */

import type { ReactElement } from "react";
import { buildTreeFromPaths, mapTree } from "@sgx4u/array";
import { TreeSelect, type TreeSelectPropsType } from "./tree-select.js";

/** Takes `items` off each kind of the Props, which a plain `Omit` would join. */
type WithoutItemsType<Props> = Props extends unknown
    ? Omit<Props, "items">
    : never;

/** The Props of a `TreeSelectModule`: those of a `TreeSelect`, with its items as paths. */
export type TreeSelectModulePropsType =
    WithoutItemsType<TreeSelectPropsType> & {
        /**
         * The paths of the items, such as `Europe/France`, which is also the
         * value. A slash at the start or the end does not count.
         */
        readonly paths: readonly string[];
    };

/**
 * Renders a TreeSelect whose items are paths. What holds an item needs no path
 * of its own.
 *
 * @example
 * <TreeSelectModule label="Place" paths={["Europe/France", "Europe/Italy"]} />
 * @see {@link TreeSelect} Takes the items as objects.
 */
export function TreeSelectModule({
    paths,
    ...props
}: TreeSelectModulePropsType): ReactElement {
    const items = mapTree({
        array: buildTreeFromPaths(paths),
        mapper: ({ name, path }) => ({ value: path, label: name }),
    });

    return <TreeSelect {...({ ...props, items } as TreeSelectPropsType)} />;
}
