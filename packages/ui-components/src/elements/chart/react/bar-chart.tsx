/** The bar chart. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import {
    chartDelay,
    chartHoverClassName,
    chartMotionClassName,
} from "../core/chart-definition.js";
import {
    barPath,
    stackValues,
    type ChartRangeType,
    type ChartStackType,
} from "../core/chart-shapes.js";
import { ChartFrame, plainNumber } from "./chart-frame.js";
import { ChartAxis, frameOf, keysOf, scaleOf } from "./chart-axis.js";
import type { ChartSeriesType, SeriesChartPropsType } from "./chart-axis.js";
import { ChartPlot } from "./chart-plot.js";

/** The Props of a BarChart. */
export type BarChartPropsType = SeriesChartPropsType & {
    /**
     * The way the bars go. Horizontal ones suit long labels.
     * @defaultValue `"vertical"`
     */
    readonly orientation?: "vertical" | "horizontal" | undefined;
    /**
     * Whether the bars of one label stand on each other in place of side by side.
     * `"percent"` makes every label as long, and shows the share of each series.
     * @defaultValue `false`
     */
    readonly stacked?: ChartStackType | undefined;
    /**
     * Whether each bar has its number at its end, and each stack its total. It
     * suits a few bars.
     * @defaultValue `false`
     */
    readonly showValues?: boolean | undefined;
    /**
     * Whether the lines of the axis are drawn.
     * @defaultValue `true`
     */
    readonly showGrid?: boolean | undefined;
};

/** The space between two bars of one label, in pixels. */
const between = 2;

/**
 * Renders numbers as bars from zero, side by side for each label or `stacked`.
 *
 * @example
 * <BarChart
 *     label="Orders"
 *     labels={["Mon", "Tue"]}
 *     series={[
 *         { name: "Web", values: [12, 18] },
 *         { name: "Shop", values: [7, 9] },
 *     ]}
 * />
 * @see LineChart, for numbers over time.
 */
export function BarChart(props: BarChartPropsType): ReactElement {
    const { labels, series, height = 240, formatValue = plainNumber } = props;
    const {
        orientation = "vertical",
        stacked = false,
        showValues = false,
        showGrid = true,
        animate = true,
    } = props;
    const vertical = orientation === "vertical";
    const keys = keysOf(series);
    const ranges = stackValues(
        series.map(({ values }) =>
            labels.map((_, index) => values[index] ?? 0),
        ),
        stacked,
    );
    /** Gives the text of a number of the axis. */
    const formatTick =
        stacked === "percent"
            ? (value: number) => `${String(value)}%`
            : formatValue;
    const { ticks, room, at } = scaleOf(ranges.flat(2), formatTick);
    /** How many bars are beside each other. */
    const columns = stacked === false ? series.length : 1;
    const bottom = height - 28;
    const longest = Math.max(...labels.map((label) => label.length)) * 7 + 12;
    const count = labels.length;

    /** Gives the sizes of the chart at a width, in pixels. */
    function measure(width: number) {
        const left = vertical ? room : Math.min(longest, width * 0.35);
        const right = width - (vertical ? 0 : 16);
        // A number at the end of a bar needs space beyond it, below zero too.
        const below = showValues && (ticks[0] as number) < 0;
        const from = vertical
            ? bottom - (below ? 14 : 0)
            : left + (below ? room : 0);
        const to = vertical
            ? showValues
                ? 22
                : 8
            : right - (showValues ? room : 0);
        const start = vertical ? left : 8;
        const band = ((vertical ? right : bottom) - start) / count;
        const thickness = Math.max(
            1,
            Math.min(
                stacked === false ? 24 : 36,
                (band * 0.75) / columns - between,
            ),
        );
        const group = columns * (thickness + between) - between;

        return {
            left,
            right,
            band,
            thickness,
            zero: at(0, from, to),
            /** Gives where a number is along its axis. */
            valueAt: (value: number) => at(value, from, to),
            /** Gives the middle of a label along the other axis. */
            middleOf: (index: number) => start + (index + 0.5) * band,
            /** Gives where a bar starts along that axis. */
            sideOf: (index: number, bar: number) =>
                start +
                (index + 0.5) * band -
                group / 2 +
                (bar % columns) * (thickness + between),
        };
    }

    return (
        <ChartFrame data-slot="bar-chart" {...frameOf(props)}>
            <ChartPlot
                label={props.label}
                height={height}
                count={count}
                indexAt={({ x, y }, width) => {
                    const { left, band } = measure(width);
                    const index = Math.floor(
                        (vertical ? x - left : y - 8) / band,
                    );

                    return index >= 0 && index < count ? index : null;
                }}
                tooltip={(index, width) => {
                    const { middleOf, valueAt } = measure(width);
                    const ends = ranges.map((places) =>
                        valueAt((places[index] as ChartRangeType)[1]),
                    );

                    return {
                        x: vertical ? middleOf(index) : Math.max(...ends),
                        y: vertical ? Math.min(...ends) : middleOf(index),
                        title: labels[index],
                        values: keys.map((key, bar) => ({
                            ...key,
                            value: formatValue(series[bar]?.values[index] ?? 0),
                        })),
                    };
                }}
            >
                {(width, active) => {
                    const sizes = measure(width);
                    const { left, right, zero, thickness } = sizes;

                    return (
                        <>
                            {vertical ? (
                                <ChartAxis
                                    area={{ left, right, top: 8, bottom }}
                                    lines={ticks.map((tick) => ({
                                        at: sizes.valueAt(tick),
                                        text: formatTick(tick),
                                    }))}
                                    labels={labels}
                                    xOf={sizes.middleOf}
                                    showGrid={showGrid}
                                />
                            ) : (
                                <g className="fill-muted-foreground stroke-muted-light text-xs">
                                    {ticks.map((tick, index) => (
                                        <g key={tick}>
                                            {showGrid && (
                                                <line
                                                    x1={sizes.valueAt(tick)}
                                                    x2={sizes.valueAt(tick)}
                                                    y1={8}
                                                    y2={bottom}
                                                />
                                            )}
                                            {index %
                                                Math.ceil(
                                                    room /
                                                        ((right - left) /
                                                            ticks.length),
                                                ) ===
                                                0 && (
                                                <text
                                                    x={sizes.valueAt(tick)}
                                                    y={bottom + 18}
                                                    textAnchor="middle"
                                                    stroke="none"
                                                >
                                                    {formatTick(tick)}
                                                </text>
                                            )}
                                        </g>
                                    ))}
                                    {labels.map((label, index) => (
                                        <text
                                            key={index}
                                            x={left - 8}
                                            y={sizes.middleOf(index)}
                                            dy="0.32em"
                                            textAnchor="end"
                                            stroke="none"
                                        >
                                            {shorten(label, left)}
                                        </text>
                                    ))}
                                </g>
                            )}
                            <g>
                                {series.map(({ name, values }, bar) =>
                                    labels.map((_, index) => {
                                        const value = values[index] ?? 0;
                                        const [from, to] = ranges[bar]?.[
                                            index
                                        ] as ChartRangeType;
                                        const start = sizes.valueAt(from);
                                        const side = sizes.sideOf(index, bar);
                                        // The last one of a stack is round, and
                                        // a gap sets the others apart.
                                        const isUnder =
                                            stacked !== false &&
                                            series
                                                .slice(bar + 1)
                                                .some(
                                                    (other) =>
                                                        (other.values[index] ??
                                                            0) *
                                                            value >
                                                        0,
                                                );
                                        const full = sizes.valueAt(to) - start;
                                        const length = isUnder
                                            ? Math.sign(full) *
                                              Math.max(0, Math.abs(full) - 1)
                                            : full;

                                        return (
                                            <path
                                                data-slot="bar-chart-bar"
                                                key={`${name} ${index}`}
                                                d={barPath({
                                                    x: vertical ? side : start,
                                                    y: vertical ? start : side,
                                                    length,
                                                    thickness,
                                                    vertical,
                                                    square: isUnder,
                                                })}
                                                fill={keys[bar]?.color}
                                                className={cn(
                                                    chartHoverClassName("dim"),
                                                    animate &&
                                                        chartMotionClassName(
                                                            orientation,
                                                        ),
                                                )}
                                                style={{
                                                    animationDelay: chartDelay(
                                                        index,
                                                        count,
                                                    ),
                                                    // A stack grows as one from zero, and a bar
                                                    // below zero grows the other way.
                                                    ...(stacked === false
                                                        ? value < 0 && {
                                                              transformOrigin:
                                                                  vertical
                                                                      ? "top"
                                                                      : "right",
                                                          }
                                                        : {
                                                              transformBox: "view-box",
                                                              transformOrigin:
                                                                  vertical
                                                                      ? `0 ${zero}px`
                                                                      : `${zero}px 0`,
                                                          }),
                                                }}
                                                opacity={
                                                    active === null ||
                                                    active === index
                                                        ? 1
                                                        : 0.5
                                                }
                                            />
                                        );
                                    }),
                                )}
                            </g>
                            {showValues &&
                                // A stack has one number, its total.
                                (stacked === false
                                    ? series
                                    : series.slice(0, 1)
                                ).map(({ name, values }, bar) =>
                                    labels.map((_, index) => {
                                        const value =
                                            stacked === false
                                                ? (values[index] ?? 0)
                                                : totalOf(series, index);
                                        const ends = (
                                            stacked === false
                                                ? [ranges[bar]]
                                                : ranges
                                        ).map(
                                            (places) =>
                                                (
                                                    places?.[
                                                        index
                                                    ] as ChartRangeType
                                                )[1],
                                        );
                                        const end = sizes.valueAt(
                                            value < 0
                                                ? Math.min(...ends)
                                                : Math.max(...ends),
                                        );
                                        const side =
                                            sizes.sideOf(index, bar) +
                                            thickness / 2;
                                        const away = value < 0 ? -1 : 1;

                                        return (
                                            <text
                                                key={`${name} ${index}`}
                                                x={
                                                    vertical
                                                        ? side
                                                        : end + away * 6
                                                }
                                                y={
                                                    vertical
                                                        ? end - away * 10
                                                        : side
                                                }
                                                dy="0.32em"
                                                textAnchor={
                                                    vertical
                                                        ? "middle"
                                                        : value < 0
                                                          ? "end"
                                                          : "start"
                                                }
                                                className={cn(
                                                    "fill-foreground text-xs",
                                                    animate &&
                                                        chartMotionClassName("fade"),
                                                )}
                                                style={{
                                                    animationDelay: chartDelay(
                                                        index,
                                                        count,
                                                    ),
                                                }}
                                            >
                                                {formatValue(value)}
                                            </text>
                                        );
                                    }),
                                )}
                        </>
                    );
                }}
            </ChartPlot>
        </ChartFrame>
    );
}

/** Adds the numbers of one label, without what adding decimals leaves behind. */
function totalOf(series: readonly ChartSeriesType[], index: number): number {
    const total = series.reduce(
        (sum, { values }) => sum + (values[index] ?? 0),
        0,
    );

    return Number(total.toFixed(10));
}

/** Cuts a name that is wider than its column. */
function shorten(label: string, width: number): string {
    const room = Math.floor((width - 8) / 7);

    return label.length > room ? `${label.slice(0, room - 1)}…` : label;
}
