/**
 * The geometry of a sparkline, in a box of 100 by 100 that is stretched to its
 * size.
 */

import { clamp } from "@sgx4u/number";
import { linePath, type ChartPointType } from "./chart-shapes.js";

/** How a sparkline draws its numbers. */
export type SparklineKindType = "line" | "area" | "bar";

/** One bar of a sparkline. */
export type SparklineBarType = {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
};

/** What a sparkline draws. */
export type SparklineShapeType = {
    /** The outline of the line, for the `d` of a `path`. Empty for bars. */
    readonly line: string;
    /** The outline of the space under the line. Empty for other kinds. */
    readonly area: string;
    /** The bars, for `bar`. */
    readonly bars: readonly SparklineBarType[];
    /** Where each number is: on the line, or in the middle of its bar. */
    readonly points: readonly ChartPointType[];
    /** The index of the first highest number, or `-1` when all are the same. */
    readonly high: number;
    /** The index of the first lowest number, or `-1` when all are the same. */
    readonly low: number;
};

/**
 * Gives what a sparkline draws for its numbers.
 *
 * A line uses the whole height for the range of the numbers, and a flat one is in
 * the middle. Bars start at zero. An area fills to zero, or to the edge nearest
 * zero, and a flat one to the floor. One number makes a flat line.
 *
 * @example
 * sparklineShape([1, 3], "line").line; // "M0 90L100 10"
 */
export function sparklineShape(
    values: readonly number[],
    kind: SparklineKindType,
): SparklineShapeType {
    const least = Math.min(...values);
    const most = Math.max(...values);
    const isBar = kind === "bar";
    const low = isBar ? Math.min(0, least) : least;
    const high = isBar ? Math.max(0, most) : most;
    /** Gives the height of a number, from the top. */
    const yOf = (value: number): number =>
        high === low
            ? // Bars of nothing stand on the floor; a flat line is in the middle.
              isBar
                ? 90
                : 50
            : 90 - ((value - low) / (high - low)) * 80;
    const marks = {
        high: most === least ? -1 : values.indexOf(most),
        low: most === least ? -1 : values.indexOf(least),
    };
    if (values.length === 0) {
        return { line: "", area: "", bars: [], points: [], ...marks };
    }
    if (isBar) {
        // Few bars keep their width, in the middle of the box.
        const slots = Math.max(8, values.length);
        const slot = 100 / slots;
        const start = ((slots - values.length) * slot) / 2;
        const zero = yOf(0);
        const bars = values.map((value, index) => {
            const at = yOf(value);
            const height = Math.max(3, Math.abs(zero - at));

            return {
                x: start + index * slot + slot * 0.1,
                y: value < 0 ? zero : zero - height,
                width: slot * 0.8,
                height,
            };
        });
        const points = bars.map(({ x, y, width }) => ({
            x: x + width / 2,
            y,
        }));

        return { line: "", area: "", bars, points, ...marks };
    }
    const single = values.length === 1;
    const points = (single ? [values[0], values[0]] : values).map(
        (value, index, all) => ({
            x: (index * 100) / (all.length - 1),
            y: yOf(value as number),
        }),
    );
    const line = linePath(points, "linear");
    const floor = yOf(clamp({ value: 0, lower: least, upper: most }) as number);

    return {
        line,
        area:
            kind === "area"
                ? `${line}L100 ${String(most === least ? 90 : floor)}L0 ${String(most === least ? 90 : floor)}Z`
                : "",
        bars: [],
        points: single ? points.slice(1) : points,
        ...marks,
    };
}
