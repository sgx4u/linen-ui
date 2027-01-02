/** The pie chart, which is a ring when it has a hole. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import {
    chartDelay,
    chartHoverClassName,
    chartMiddle,
    chartMotionClassName,
} from "../core/chart-definition.js";
import { ringPath, turnPoint } from "../core/chart-shapes.js";
import { RoundChart } from "./round-chart.js";
import type { RoundChartPropsType } from "./round-chart.js";

/** The Props of a PieChart. */
export type PieChartPropsType = RoundChartPropsType & {
    /**
     * How much of the radius is a hole, from 0 to 1.
     * @defaultValue `0`
     */
    readonly hole?: number | undefined;
    /**
     * Whether the large slices have their share beside them.
     * @defaultValue `false`
     */
    readonly showLabels?: boolean | undefined;
};

/**
 * Renders the parts of a whole as slices. It suits up to five or six of them; a
 * BarChart compares more. A number below zero is drawn as 0, and the table and the
 * tooltip say the real one.
 *
 * @example
 * <PieChart
 *     label="Visits by device"
 *     hole={0.65}
 *     items={[
 *         { name: "Phone", value: 62 },
 *         { name: "Desktop", value: 38 },
 *     ]}
 * >
 *     <strong>100</strong>
 * </PieChart>
 * @see BarChart
 */
export function PieChart({
    hole = 0,
    showLabels = false,
    ...props
}: PieChartPropsType): ReactElement {
    const { items, animate = true } = props;
    const sizes = items.map(({ value }) => Math.max(0, value));
    // With nothing over zero there is no whole to share.
    const total = sizes.reduce((sum, size) => sum + size, 0) || 1;

    return (
        <RoundChart
            data-slot="pie-chart"
            {...props}
            partsOf={(width, height) => {
                // A share is wider than it is high.
                const outer = Math.min(
                    width / 2 - (showLabels ? 30 : 4),
                    height / 2 - (showLabels ? 24 : 4),
                );

                return sizes.map((size, index) => {
                    const before = sizes
                        .slice(0, index)
                        .reduce((sum, other) => sum + other, 0);

                    return {
                        from: before / total,
                        to: (before + size) / total,
                        outer,
                        inner: outer * hole,
                    };
                });
            }}
            draw={(parts, keys, active) =>
                parts.map((part, index) => {
                    const share = part.to - part.from;
                    const middle = turnPoint(
                        (part.from + part.to) / 2,
                        part.outer + 16,
                    );

                    return (
                        <g
                            key={index}
                            className={
                                animate
                                    ? chartMotionClassName("shape")
                                    : undefined
                            }
                            style={{
                                ...chartMiddle,
                                animationDelay: chartDelay(index, parts.length),
                            }}
                        >
                            <path
                                data-slot="pie-chart-slice"
                                d={ringPath(part)}
                                fill={keys[index]?.color}
                                opacity={
                                    active === null || active === index
                                        ? 1
                                        : 0.5
                                }
                                // A gap is only between two slices.
                                strokeWidth={share === 0 || share === 1 ? 0 : 2}
                                className={cn(
                                    "stroke-background",
                                    chartHoverClassName("dim"),
                                )}
                            />
                            {/* Beside a thin slice the words would touch. */}
                            {showLabels && share >= 0.05 && (
                                <text
                                    x={middle.x}
                                    y={middle.y}
                                    dy="0.32em"
                                    textAnchor="middle"
                                    className="fill-foreground text-xs"
                                >
                                    {Math.round(share * 100)}%
                                </text>
                            )}
                        </g>
                    );
                })
            }
        />
    );
}
