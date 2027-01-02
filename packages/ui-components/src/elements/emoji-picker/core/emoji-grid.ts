/** Moving by the keys in a grid of emoji that has several sections. */

import { indexOfKey } from "linen-ui";

/** A row of the grid: the indexes of its first and after its last cell. */
type GridRowType = { readonly from: number; readonly to: number };

/** Gives the rows of sections with these many cells. */
function rowsOf(
    counts: readonly number[],
    columns: number,
): readonly GridRowType[] {
    const rows: GridRowType[] = [];
    let first = 0;
    for (const count of counts) {
        for (let at = 0; at < count; at += columns) {
            rows.push({
                from: first + at,
                to: first + Math.min(count, at + columns),
            });
        }
        first += count;
    }

    return rows;
}

/**
 * Gives the cell a key moves to, or `undefined` for a key that does not move.
 *
 * Left and Right go through every cell. Up and Down keep the column, or take the
 * last cell of a shorter row. Home and End go to the ends of the row, and with
 * `ctrl` to the first and last cell. PageUp and PageDown move `page` rows.
 * Nothing goes around the ends.
 *
 * @example
 * cellByKey({ key: "ArrowDown", counts: [10], columns: 8, index: 1 }); // 9
 */
export function cellByKey({
    key,
    counts,
    columns,
    index,
    ctrl = false,
    page = 5,
    rightToLeft = false,
}: {
    /** The key that was pressed. */
    readonly key: string;
    /** How many cells each section has. */
    readonly counts: readonly number[];
    /** How many cells a row has. */
    readonly columns: number;
    /** The cell the keys are on. */
    readonly index: number;
    /**
     * Whether Ctrl or Meta is held.
     * @defaultValue `false`
     */
    readonly ctrl?: boolean | undefined;
    /**
     * How many rows PageUp and PageDown move.
     * @defaultValue `5`
     */
    readonly page?: number | undefined;
    /**
     * Whether the grid reads right to left.
     * @defaultValue `false`
     */
    readonly rightToLeft?: boolean | undefined;
}): number | undefined {
    const count = counts.reduce((sum, one) => sum + one, 0);
    if (count === 0) return undefined;
    if (ctrl && (key === "Home" || key === "End")) {
        return key === "Home" ? 0 : count - 1;
    }
    const across = indexOfKey({
        key,
        current: index,
        count,
        orientation: "horizontal",
        loop: false,
        rightToLeft,
    });
    const rows = rowsOf(counts, columns);
    const at = rows.findIndex((row) => index < row.to);
    const row = rows[at] as GridRowType;
    if (key === "Home") return row.from;
    if (key === "End") return row.to - 1;
    if (across !== undefined) return across;

    const steps: Record<string, number> = {
        ArrowUp: -1,
        ArrowDown: 1,
        PageUp: -page,
        PageDown: page,
    };
    const step = steps[key];
    if (step === undefined) return undefined;
    const next = rows[
        Math.max(0, Math.min(rows.length - 1, at + step))
    ] as GridRowType;

    return next === row
        ? index
        : Math.min(next.from + index - row.from, next.to - 1);
}
