/** Numbers in rows and columns as colored cells. */

import type { ReactElement } from "react";
import { heatmapPartClassName } from "../core/heatmap-classes.js";
import { heatLevel } from "../core/heatmap-days.js";
import { plainNumber } from "./chart-frame.js";
import { HeatmapFrame, type HeatmapBasePropsType } from "./heatmap-frame.js";

/** The Props of a `Heatmap`. */
export type HeatmapPropsType = HeatmapBasePropsType & {
    /** The names of the rows. Each is there once. */
    readonly rows: readonly string[];
    /** The names of the columns. Each is there once. */
    readonly columns: readonly string[];
    /**
     * The numbers, one list for each row with one for each column. A missing or
     * `null` one is an empty cell.
     */
    readonly values: readonly (readonly (number | null)[])[];
    /**
     * Whether each cell shows its number.
     * @defaultValue `false`
     */
    readonly showValues?: boolean | undefined;
};

/**
 * Renders numbers as a table whose cells are colored from faint to strong, from
 * zero or the lowest number to the highest.
 *
 * It is one Tab stop: the arrow keys, Home and End move between the cells, and
 * the one in use has a tooltip.
 *
 * @example
 * <Heatmap
 *     label="Edits by hour"
 *     rows={["Mon", "Tue"]}
 *     columns={["9:00", "10:00"]}
 *     values={[[3, 8], [null, 5]]}
 *     showValues
 * />
 * @see CalendarHeatmap, for a number for each day.
 */
export function Heatmap({
    rows,
    columns,
    values,
    showValues = false,
    valueName = "",
    labels,
    formatValue = plainNumber,
    ...props
}: HeatmapPropsType): ReactElement {
    const numbers = values.flat().filter((value) => value !== null);
    const low = Math.min(0, ...numbers);
    const high = Math.max(low, ...numbers);
    const none = labels?.empty ?? "No data";

    return (
        <HeatmapFrame
            data-slot="heatmap"
            {...props}
            valueName={valueName}
            labels={labels}
            calendar={false}
            head={
                <tr data-slot="heatmap-row">
                    <td data-slot="heatmap-corner" />
                    {columns.map((column, index) => (
                        <th
                            data-slot="heatmap-column-header"
                            key={index}
                            scope="col"
                            className={heatmapPartClassName("columnHeader")}
                        >
                            {column}
                        </th>
                    ))}
                </tr>
            }
            lines={rows.map((row, line) => ({
                header: row,
                cells: columns.map((column, place) => {
                    const value = values[line]?.[place] ?? null;
                    const text = value === null ? "" : formatValue(value);

                    return {
                        level:
                            value === null ? null : heatLevel(value, low, high),
                        value: text,
                        title: `${row} · ${column}`,
                        name:
                            value === null
                                ? none
                                : `${text} ${valueName}`.trim(),
                        shown: showValues && value !== null,
                    };
                }),
            }))}
        />
    );
}
