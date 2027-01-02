/** The radar chart. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import {
    chartDelay,
    chartMiddle,
    chartMotionClassName,
} from "../core/chart-definition.js";
import { linePath, turnPoint } from "../core/chart-shapes.js";
import { ChartFrame, plainNumber } from "./chart-frame.js";
import { frameOf, lineKeysOf, scaleOf } from "./chart-axis.js";
import type { SeriesChartPropsType } from "./chart-axis.js";
import { ChartLine } from "./chart-line.js";
import { ChartMarker, ChartPlot } from "./chart-plot.js";

/** The Props of a RadarChart. */
export type RadarChartPropsType = SeriesChartPropsType & {
    /**
     * Whether each number has a dot.
     * @defaultValue `false`
     */
    readonly showDots?: boolean | undefined;
    /**
     * Whether the rings and the spokes are drawn.
     * @defaultValue `true`
     */
    readonly showGrid?: boolean | undefined;
    /**
     * Whether each shape is filled.
     * @defaultValue `true`
     */
    readonly showFill?: boolean | undefined;
};

/**
 * Renders the shape of a few numbers, from 0, on spokes around a middle. It needs
 * three labels or more, and suits one to three series on the same scale.
 *
 * @example
 * <RadarChart
 *     label="Skills"
 *     labels={["Design", "Code", "Writing", "Research", "Sales"]}
 *     series={[{ name: "Team", values: [4, 5, 3, 4, 2] }]}
 * />
 * @see BarChart, which is easier to compare.
 */
export function RadarChart(props: RadarChartPropsType): ReactElement {
    const { labels, series, height = 240, formatValue = plainNumber } = props;
    const { showDots = false, showGrid = true, showFill = true } = props;
    const { animate = true } = props;
    const keys = lineKeysOf(series);
    const { ticks, at } = scaleOf(
        series.flatMap(({ values }) => values),
        formatValue,
    );
    const count = labels.length;

    /**
     * Gives the length of a spoke. It fits a box narrower than it is high, and is
     * shorter when the labels at the sides are long, but never under 24 for them.
     */
    function radiusIn(width: number): number {
        const rooms = labels.map((label, index) => {
            const side = Math.abs(turnPoint(index / count, 1).x);

            // A label at the top or the bottom is beside no spoke.
            return side < 0.01
                ? Infinity
                : (width / 2 - label.length * 7) / side - 14;
        });

        return Math.min(
            Math.min(width, height) / 2 - 28,
            Math.max(24, Math.min(...rooms)),
        );
    }

    /** Gives the closed outline of a shape from the radius at each spoke. */
    function outlineOf(radiusOf: (index: number) => number): string {
        const points = labels.map((_, index) =>
            turnPoint(index / count, radiusOf(index)),
        );

        return `${linePath(points, "linear")}Z`;
    }

    return (
        <ChartFrame data-slot="radar-chart" {...frameOf(props, keys)}>
            <ChartPlot
                label={props.label}
                height={height}
                count={count}
                indexAt={({ x, y }, width) => {
                    const turn =
                        Math.atan2(x - width / 2, height / 2 - y) /
                        (2 * Math.PI);

                    return Math.round((turn + 1) * count) % count;
                }}
                tooltip={(index, width) => {
                    const { x, y } = turnPoint(index / count, radiusIn(width));

                    return {
                        x: width / 2 + x,
                        y: height / 2 + y,
                        title: labels[index],
                        values: keys.map((key, shape) => ({
                            ...key,
                            value: formatValue(
                                series[shape]?.values[index] ?? 0,
                            ),
                        })),
                    };
                }}
            >
                {(width, _active, marker) => {
                    const radius = radiusIn(width);

                    return (
                        <g transform={`translate(${width / 2} ${height / 2})`}>
                            {showGrid && (
                                <g fill="none" className="stroke-muted-light">
                                    {ticks.slice(1).map((tick) => (
                                        <path
                                            key={tick}
                                            d={outlineOf(() =>
                                                at(tick, 0, radius),
                                            )}
                                        />
                                    ))}
                                    {labels.map((_, index) => {
                                        const { x, y } = turnPoint(
                                            index / count,
                                            radius,
                                        );

                                        return (
                                            <line key={index} x2={x} y2={y} />
                                        );
                                    })}
                                </g>
                            )}
                            {labels.map((label, index) => {
                                const { x, y } = turnPoint(
                                    index / count,
                                    radius + 14,
                                );

                                return (
                                    <text
                                        key={index}
                                        x={x}
                                        y={y}
                                        dy="0.32em"
                                        textAnchor={
                                            Math.abs(x) < 1
                                                ? "middle"
                                                : x > 0
                                                  ? "start"
                                                  : "end"
                                        }
                                        className="fill-muted-foreground text-xs"
                                    >
                                        {label}
                                    </text>
                                );
                            })}
                            <g>
                                {series.map(({ values }, shape) => {
                                    const color = keys[shape]?.color;
                                    const radiusOf = (index: number): number =>
                                        at(values[index] ?? 0, 0, radius);

                                    return (
                                        <g key={shape}>
                                            {showFill && (
                                                <path
                                                    data-slot="radar-chart-area"
                                                    d={outlineOf(radiusOf)}
                                                    fill={color}
                                                    fillOpacity="0.15"
                                                    style={chartMiddle}
                                                    className={
                                                        animate
                                                            ? chartMotionClassName("shape")
                                                            : undefined
                                                    }
                                                />
                                            )}
                                            <ChartLine
                                                data-slot="radar-chart-line"
                                                d={outlineOf(radiusOf)}
                                                stroke={color}
                                                strokeDasharray={
                                                    keys[shape]?.dash
                                                }
                                                animate={animate}
                                            />
                                            {labels.map((_, index) => {
                                                const { x, y } = turnPoint(
                                                    index / count,
                                                    radiusOf(index),
                                                );

                                                return (
                                                    showDots && (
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
                                                                    chartMotionClassName("fade"),
                                                            )}
                                                            style={{
                                                                animationDelay: `calc(420ms + ${chartDelay(index, count)})`,
                                                            }}
                                                        />
                                                    )
                                                );
                                            })}
                                            {!showDots && (
                                                <ChartMarker
                                                    marker={marker}
                                                    color={color}
                                                    at={turnPoint(
                                                        (marker?.index ?? 0) /
                                                            count,
                                                        radiusOf(
                                                            marker?.index ?? 0,
                                                        ),
                                                    )}
                                                />
                                            )}
                                        </g>
                                    );
                                })}
                            </g>
                        </g>
                    );
                }}
            </ChartPlot>
        </ChartFrame>
    );
}
