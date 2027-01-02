/** The line chart and the area chart. */

import { useId, type ReactElement } from "react";
import { cn } from "linen-ui";
import {
    chartDelay,
    chartHoverClassName,
    chartMotionClassName,
} from "../core/chart-definition.js";
import {
    bandPath,
    linePath,
    stackValues,
    type ChartCurveType,
    type ChartRangeType,
    type ChartStackType,
} from "../core/chart-shapes.js";
import { ChartFrame, plainNumber } from "./chart-frame.js";
import { ChartAxis, frameOf, lineKeysOf, scaleOf } from "./chart-axis.js";
import type { SeriesChartPropsType } from "./chart-axis.js";
import { ChartLine } from "./chart-line.js";
import { ChartMarker, ChartPlot } from "./chart-plot.js";

/** The Props of a LineChart and of an AreaChart. */
export type LineChartPropsType = SeriesChartPropsType & {
    /**
     * How a line goes from one number to the next.
     * @defaultValue `"smooth"`
     */
    readonly curve?: ChartCurveType | undefined;
    /**
     * Whether each number has a dot.
     * @defaultValue `false`
     */
    readonly showDots?: boolean | undefined;
    /**
     * Whether the lines of the axis are drawn.
     * @defaultValue `true`
     */
    readonly showGrid?: boolean | undefined;
};

/** The Props of an AreaChart: those of a LineChart, and how its areas stand. */
export type AreaChartPropsType = LineChartPropsType & {
    /**
     * Whether the areas stand on each other. `"percent"` fills the whole height,
     * and shows the share of each series.
     * @defaultValue `false`
     */
    readonly stacked?: ChartStackType | undefined;
};

/** Renders the lines, with a wash of their color under them when `filled`. */
function Lines({
    filled,
    stacked = false,
    ...props
}: AreaChartPropsType & {
    /** Whether the space under each line is filled. */
    readonly filled: boolean;
}): ReactElement {
    const { labels, series, height = 240, formatValue = plainNumber } = props;
    const { curve = "smooth", showDots = false, showGrid = true } = props;
    const { animate = true } = props;
    const id = useId();
    const keys = lineKeysOf(series);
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
    const bottom = height - 28;
    const last = labels.length - 1;

    /** Gives the distance of a label from the left. One label is in the middle. */
    function xOf(index: number, width: number): number {
        const space = width - room - 24;

        return room + 8 + (last === 0 ? space / 2 : (index / last) * space);
    }

    /** Gives the points of the start of one series, or of its end. */
    function pointsOf(
        places: readonly ChartRangeType[],
        end: 0 | 1,
        width: number,
    ) {
        return places.map((place, index) => ({
            x: xOf(index, width),
            y: at(place[end], bottom, 8),
        }));
    }

    return (
        <ChartFrame
            data-slot={filled ? "area-chart" : "line-chart"}
            {...frameOf(props, keys)}
        >
            <ChartPlot
                label={props.label}
                height={height}
                count={labels.length}
                indexAt={({ x }, width) => {
                    const part =
                        (x - xOf(0, width)) /
                        (xOf(last, width) - xOf(0, width));

                    // One label has no distance to divide by.
                    return last === 0
                        ? 0
                        : Math.max(0, Math.min(last, Math.round(part * last)));
                }}
                tooltip={(index, width) => ({
                    x: xOf(index, width),
                    y: Math.min(
                        ...ranges.map((places) =>
                            at((places[index] as ChartRangeType)[1], bottom, 8),
                        ),
                    ),
                    title: labels[index],
                    values: keys.map((key, line) => ({
                        ...key,
                        value: formatValue(series[line]?.values[index] ?? 0),
                    })),
                })}
            >
                {(width, _active, marker) => (
                    <>
                        <ChartAxis
                            area={{ left: room, right: width, top: 8, bottom }}
                            lines={ticks.map((tick) => ({
                                at: at(tick, bottom, 8),
                                text: formatTick(tick),
                            }))}
                            labels={labels}
                            xOf={(index) => xOf(index, width)}
                            showGrid={showGrid}
                        />
                        {marker !== null && (
                            <line
                                data-slot="chart-cursor"
                                key={marker.visit}
                                y1={8}
                                y2={bottom}
                                className={cn(
                                    "stroke-muted-foreground",
                                    chartHoverClassName("marker"),
                                    !marker.isOpen &&
                                        chartHoverClassName("gone"),
                                )}
                                style={{
                                    transform: `translateX(${xOf(marker.index, width)}px)`,
                                }}
                            />
                        )}
                        {series.map((_, line) => {
                            const places = ranges[
                                line
                            ] as readonly ChartRangeType[];
                            const points = pointsOf(places, 1, width);
                            const color = keys[line]?.color;
                            const path = linePath(points, curve);

                            return (
                                <g key={line}>
                                    {filled && (
                                        <>
                                            <linearGradient
                                                id={`${id}-${line}`}
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    stopColor={color}
                                                    stopOpacity={
                                                        stacked === false
                                                            ? 0.3
                                                            : 0.5
                                                    }
                                                />
                                                <stop
                                                    offset="1"
                                                    stopColor={color}
                                                    stopOpacity={
                                                        stacked === false
                                                            ? 0.05
                                                            : 0.25
                                                    }
                                                />
                                            </linearGradient>
                                            <path
                                                data-slot="chart-area"
                                                d={bandPath(
                                                    points,
                                                    pointsOf(places, 0, width),
                                                    curve,
                                                )}
                                                fill={`url(#${id}-${line})`}
                                                className={
                                                    animate
                                                        ? chartMotionClassName("fade")
                                                        : undefined
                                                }
                                                style={{
                                                    animationDelay: "120ms",
                                                }}
                                            />
                                        </>
                                    )}
                                    <ChartLine
                                        data-slot="chart-line"
                                        d={path}
                                        stroke={color}
                                        strokeDasharray={keys[line]?.dash}
                                        animate={animate}
                                    />
                                    {points.map(
                                        ({ x, y }, index) =>
                                            // One number alone is only a dot.
                                            (showDots || last === 0) && (
                                                <circle
                                                    data-slot="chart-dot"
                                                    key={index}
                                                    cx={x}
                                                    cy={y}
                                                    r="4"
                                                    fill={color}
                                                    strokeWidth="2"
                                                    className={cn(
                                                        "stroke-background",
                                                        animate &&
                                                            showDots &&
                                                            chartMotionClassName("fade"),
                                                    )}
                                                    style={{
                                                        animationDelay: `calc(360ms + ${chartDelay(index, labels.length)})`,
                                                    }}
                                                />
                                            ),
                                    )}
                                    {!showDots && last > 0 && (
                                        <ChartMarker
                                            marker={marker}
                                            color={color}
                                            at={points[marker?.index ?? 0]}
                                        />
                                    )}
                                </g>
                            );
                        })}
                    </>
                )}
            </ChartPlot>
        </ChartFrame>
    );
}

/**
 * Renders numbers that change along an axis, such as over time, as lines. The
 * axis always holds zero.
 *
 * @example
 * <LineChart
 *     label="Visits"
 *     labels={["Mon", "Tue", "Wed"]}
 *     series={[{ name: "Visits", values: [120, 180, 150] }]}
 * />
 * @see {@link AreaChart} Fills the space under the line.
 */
export function LineChart(props: LineChartPropsType): ReactElement {
    return <Lines {...props} filled={false} />;
}

/**
 * Renders a LineChart with the space under each line filled, for how much there
 * is and not only how it moves. It suits one or two series, and more of them when
 * they are `stacked`.
 *
 * @example
 * <AreaChart
 *     label="Storage"
 *     labels={["May", "June"]}
 *     series={[{ name: "Used", values: [40, 62] }]}
 * />
 * @see {@link LineChart}
 */
export function AreaChart(props: AreaChartPropsType): ReactElement {
    return <Lines {...props} filled />;
}
