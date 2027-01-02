/**
 * The geometry of a chart: the numbers beside its axis, and the outlines of its
 * lines, bars and rings.
 */

import { getNiceTicks } from "@sgx4u/number";

/** One place in a chart, in pixels. */
export type ChartPointType = {
    /** The distance from the left. */
    readonly x: number;
    /** The distance from the top. */
    readonly y: number;
};

/** How a line goes from one point to the next. */
export type ChartCurveType = "linear" | "smooth" | "step";

/**
 * Gives round numbers for an axis that holds every value, from low to high. Zero
 * is always one of them, so the length of a bar is true to its value.
 *
 * @example
 * axisTicks([12, 87]); // [0, 20, 40, 60, 80, 100]
 */
export function axisTicks(values: readonly number[]): readonly number[] {
    const start = Math.min(0, ...values);
    const end = Math.max(0, ...values);

    // With nothing but zeros, the axis still needs a length.
    return getNiceTicks({
        start,
        end: start === end ? 1 : end,
        count: 4,
    }) as number[];
}

/** Whether series stand on each other, and `"percent"` for their share of the whole. */
export type ChartStackType = boolean | "percent";

/** Where a number starts and ends along the axis of the numbers. */
export type ChartRangeType = readonly [from: number, to: number];

/**
 * Gives where each number starts and ends: from zero, or from the end of the one
 * under it when they are stacked. Numbers below zero stack the other way. Each
 * series has one number for each label.
 *
 * @example
 * stackValues([[2, 1], [3, -4]], true); // [[[0, 2], [0, 1]], [[2, 5], [0, -4]]]
 */
export function stackValues(
    values: readonly (readonly number[])[],
    stacked: ChartStackType,
): readonly (readonly ChartRangeType[])[] {
    /** Takes off what adding decimals leaves behind, as in `0.1 + 0.2`. */
    const round = (value: number): number => Number(value.toPrecision(12));

    return values.map((numbers, series) =>
        numbers.map((value, index) => {
            if (stacked === false) return [0, value] as const;

            const start = values
                .slice(0, series)
                .map((others) => others[index] ?? 0)
                .filter((other) => other < 0 === value < 0)
                .reduce((sum, other) => sum + other, 0);
            const whole =
                stacked === "percent"
                    ? values.reduce(
                          (sum, others) => sum + Math.abs(others[index] ?? 0),
                          0,
                      ) / 100
                    : 1;

            // With nothing but zeros there is no whole to share.
            return [
                round(start / (whole || 1)),
                round((start + value) / (whole || 1)),
            ] as const;
        }),
    );
}

/**
 * Gives the outline of a line through points, for the `d` of a `path`.
 *
 * `smooth` never goes above or below the two points it joins.
 *
 * @example
 * linePath([{ x: 0, y: 10 }, { x: 20, y: 0 }], "linear"); // "M0 10L20 0"
 */
export function linePath(
    points: readonly ChartPointType[],
    curve: ChartCurveType,
): string {
    return points
        .map(({ x, y }, index) => {
            const from = points[index - 1];
            if (from === undefined) return `M${x} ${y}`;
            if (curve === "linear") return `L${x} ${y}`;

            const middle = (from.x + x) / 2;

            return curve === "step"
                ? `H${middle}V${y}H${x}`
                : `C${middle} ${from.y} ${middle} ${y} ${x} ${y}`;
        })
        .join("");
}

/**
 * Gives the outline of the space between two lines over the same labels.
 *
 * @example
 * bandPath([{ x: 0, y: 5 }, { x: 9, y: 2 }], [{ x: 0, y: 8 }, { x: 9, y: 8 }], "linear");
 * // "M0 5L9 2L9 8L0 8Z"
 */
export function bandPath(
    upper: readonly ChartPointType[],
    lower: readonly ChartPointType[],
    curve: ChartCurveType,
): string {
    const back = linePath([...lower].reverse(), curve).replace("M", "L");

    return `${linePath(upper, curve)}${back}Z`;
}

/**
 * Gives the outline of a bar that is round at its far end and square where it
 * starts. `length` is negative for a bar that goes left or up.
 *
 * @example
 * barPath({ x: 0, y: 100, length: -40, thickness: 20, vertical: true });
 */
export function barPath(input: {
    /** The left of the bar, or where a bar that is not vertical starts. */
    readonly x: number;
    /** The top of the bar, or where a vertical one starts. */
    readonly y: number;
    /** How long it is, and to which side. */
    readonly length: number;
    /** How thick it is. */
    readonly thickness: number;
    /** Whether it goes up and down. */
    readonly vertical: boolean;
    /**
     * Whether its far end is square, as another bar stands on it.
     * @defaultValue `false`
     */
    readonly square?: boolean | undefined;
}): string {
    const { x, y, length, thickness, vertical, square = false } = input;
    const radius = square ? 0 : Math.min(4, Math.abs(length), thickness / 2);
    const turn = Math.sign(length) * radius;
    const straight = length - turn;
    const across = thickness - 2 * radius;

    return vertical
        ? `M${x} ${y}v${straight}q0 ${turn} ${radius} ${turn}h${across}q${radius} 0 ${radius} ${-turn}v${-straight}z`
        : `M${x} ${y}h${straight}q${turn} 0 ${turn} ${radius}v${across}q0 ${radius} ${-turn} ${radius}h${-straight}z`;
}

/**
 * Gives the place at a part of a turn around the middle, which is at 0, 0. A turn
 * starts at the top and goes clockwise.
 *
 * @example
 * turnPoint(0.25, 10); // { x: 10, y: 0 }
 */
export function turnPoint(turn: number, radius: number): ChartPointType {
    const angle = turn * 2 * Math.PI;

    // Rounded, so the server and the browser write the same number.
    return {
        x: Number((radius * Math.sin(angle)).toFixed(3)) + 0,
        y: Number((-radius * Math.cos(angle)).toFixed(3)) + 0,
    };
}

/**
 * Gives the outline of a part of a ring around 0, 0, or of a slice when `inner`
 * is 0.
 *
 * @example
 * ringPath({ from: 0, to: 0.25, outer: 100, inner: 60 });
 * @see {@link turnPoint} Says how a turn is counted.
 */
export function ringPath(input: {
    /** Where it starts, as a part of a turn. */
    readonly from: number;
    /** Where it ends, as a part of a turn. */
    readonly to: number;
    /** The distance of its outside from the middle. */
    readonly outer: number;
    /** The distance of its inside from the middle. */
    readonly inner: number;
}): string {
    const { from, outer, inner } = input;
    // An arc that ends where it starts draws nothing, so a full turn stops short.
    const to = Math.min(input.to, from + 0.9999);
    const large = to - from > 0.5 ? 1 : 0;
    const [a, b, c, d] = [
        turnPoint(from, outer),
        turnPoint(to, outer),
        turnPoint(to, inner),
        turnPoint(from, inner),
    ];

    return (
        `M${a.x} ${a.y}A${outer} ${outer} 0 ${large} 1 ${b.x} ${b.y}` +
        `L${c.x} ${c.y}A${inner} ${inner} 0 ${large} 0 ${d.x} ${d.y}Z`
    );
}
