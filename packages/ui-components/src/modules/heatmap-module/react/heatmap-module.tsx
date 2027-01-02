/**
 * The module of the Heatmap: the rows of a Page document as numbers. A Heatmap
 * Node renders through it.
 */

import type { ReactElement } from "react";
import { chunk } from "@sgx4u/array";
import { numberIn } from "linen-ui/react";
import {
    Heatmap,
    type HeatmapPropsType,
} from "../../../elements/chart/react/heatmap.js";

/** The Props of a `HeatmapModule`: those of a `Heatmap`, with its numbers as words. */
export type HeatmapModulePropsType = Omit<
    HeatmapPropsType,
    "rows" | "columns" | "values"
> & {
    /** The heads of the columns. The first is that of the names of the rows. */
    readonly columns: readonly string[];
    /**
     * The words of every cell, row after row: the name of a row, then its
     * numbers. One with no number in it is an empty cell.
     */
    readonly rows: readonly string[];
};

/**
 * Renders a Heatmap from the `columns` and `rows` a Chart takes.
 *
 * @example
 * <HeatmapModule
 *     label="Edits"
 *     columns={["", "Mon", "Tue"]}
 *     rows={["Morning", "3", "5", "Evening", "1", "0"]}
 * />
 * @see {@link Heatmap} Takes the numbers as numbers.
 */
export function HeatmapModule({
    columns,
    rows,
    ...props
}: HeatmapModulePropsType): ReactElement {
    const body = chunk({ array: rows, size: columns.length || 1 });

    return (
        <Heatmap
            {...props}
            columns={columns.slice(1)}
            rows={body.map(([name = ""]) => name)}
            values={body.map((row) =>
                row.slice(1).map((cell) => numberIn(cell) ?? null),
            )}
        />
    );
}
