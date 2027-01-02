/** What the pie chart and the radial chart share. */

import type { ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import { chartMotionClassName } from "../core/chart-definition.js";
import { turnPoint } from "../core/chart-shapes.js";
import type { ChartPointType } from "../core/chart-shapes.js";
import { ChartFrame, plainNumber } from "./chart-frame.js";
import type { ChartBasePropsType, ChartKeyType } from "./chart-frame.js";
import { keysOf } from "./chart-axis.js";
import { ChartPlot } from "./chart-plot.js";

/** One number of a round chart. */
export type ChartItemType = {
    /** What the number is. Each is there once. */
    readonly name: string;
    /** The number. One below zero is drawn as 0. */
    readonly value: number;
    /** The color, as a CSS value, in place of the next one of the theme. */
    readonly color?: string | undefined;
};

/** The Props of a round chart. */
export type RoundChartPropsType = ChartBasePropsType & {
    /** The numbers. With more than eight, put the smallest together as one. */
    readonly items: readonly ChartItemType[];
    /**
     * The height of the drawing, in pixels.
     * @defaultValue `240`
     */
    readonly height?: number | undefined;
    /** What is in the hole in the middle, such as the total. */
    readonly children?: ReactNode;
};

/** The place of one number in a round chart. */
export type RoundPartType = {
    /** Where it starts, as a part of a turn from the top. */
    readonly from: number;
    /** Where it ends. */
    readonly to: number;
    /** The distance of its outside from the middle. */
    readonly outer: number;
    /** The distance of its inside from the middle. */
    readonly inner: number;
};

/**
 * Gives the index of the part under a point, or `null` when there is none.
 *
 * @example
 * partAt([{ from: 0, to: 0.5, outer: 100, inner: 0 }], { x: 10, y: 0 }); // 0
 */
export function partAt(
    parts: readonly RoundPartType[],
    point: ChartPointType,
): number | null {
    const distance = Math.hypot(point.x, point.y);
    const turn = (Math.atan2(point.x, -point.y) / (2 * Math.PI) + 1) % 1;
    const index = parts.findIndex(
        ({ from, to, outer, inner }) =>
            distance >= inner &&
            distance <= outer &&
            turn >= from &&
            turn <= to,
    );

    return index === -1 ? null : index;
}

/**
 * Renders a round chart in its frame, with its legend and what is in its hole.
 *
 * @example
 * <RoundChart
 *     {...props}
 *     partsOf={(width, height) => [
 *         { from: 0, to: 1, outer: Math.min(width, height) / 2, inner: 0 },
 *     ]}
 *     draw={(parts, keys) => <path d={ringPath(parts[0])} fill={keys[0].color} />}
 * />
 */
export function RoundChart({
    items,
    height = 240,
    formatValue = plainNumber,
    showLegend = items.length > 1,
    animate = true,
    children,
    hasTrack = false,
    partsOf,
    draw,
    ...frame
}: RoundChartPropsType & {
    /**
     * Whether a number of 0 shows too, as an empty track.
     * @defaultValue `false`
     */
    readonly hasTrack?: boolean | undefined;
    /** Gives the place of each number in a drawing of a width and a height. */
    readonly partsOf: (
        width: number,
        height: number,
    ) => readonly RoundPartType[];
    /** Draws the numbers around 0, 0. */
    readonly draw: (
        parts: readonly RoundPartType[],
        keys: readonly ChartKeyType[],
        active: number | null,
    ) => ReactNode;
}): ReactElement {
    const keys = keysOf(items);
    const empty =
        items.length === 0 ||
        (!hasTrack && items.every(({ value }) => value === 0));

    return (
        <ChartFrame
            data-slot="round-chart"
            {...frame}
            animate={animate}
            legend={showLegend ? keys : []}
            columns={["", frame.label]}
            rows={
                empty
                    ? []
                    : items.map(({ name, value }) => [name, formatValue(value)])
            }
        >
            <div className="relative">
                <ChartPlot
                    label={frame.label}
                    height={height}
                    count={items.length}
                    indexAt={({ x, y }, width) =>
                        partAt(partsOf(width, height), {
                            x: x - width / 2,
                            y: y - height / 2,
                        })
                    }
                    tooltip={(index, width) => {
                        const part = partsOf(width, height)[
                            index
                        ] as RoundPartType;
                        const { x, y } = turnPoint(
                            (part.from + part.to) / 2,
                            (part.inner + part.outer) / 2,
                        );

                        return {
                            x: width / 2 + x,
                            y: height / 2 + y,
                            values: [
                                {
                                    ...(keys[index] as ChartKeyType),
                                    value: formatValue(
                                        (items[index] as ChartItemType).value,
                                    ),
                                },
                            ],
                        };
                    }}
                >
                    {(width, active) => (
                        <g transform={`translate(${width / 2} ${height / 2})`}>
                            {draw(partsOf(width, height), keys, active)}
                        </g>
                    )}
                </ChartPlot>
                <div
                    data-slot="chart-center"
                    className={cn(
                        "pointer-events-none absolute inset-0 grid place-content-center text-center",
                        animate && chartMotionClassName("fade"),
                    )}
                    style={{ animationDelay: "320ms" }}
                >
                    {children}
                </div>
            </div>
        </ChartFrame>
    );
}
