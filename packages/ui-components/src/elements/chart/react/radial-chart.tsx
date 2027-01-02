/** The radial chart: bars around a middle, or one as a gauge. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import {
    chartDelay,
    chartHoverClassName,
    chartMiddle,
    chartMotionClassName,
} from "../core/chart-definition.js";
import { ringPath } from "../core/chart-shapes.js";
import { RoundChart } from "./round-chart.js";
import type { ChartItemType, RoundChartPropsType } from "./round-chart.js";

/** The Props of a RadialChart. */
export type RadialChartPropsType = RoundChartPropsType & {
    /**
     * The number a full bar stands for. The largest number, without it. With one
     * over 0, items that are all 0 are empty tracks, and not no data.
     */
    readonly max?: number | undefined;
};

/** How much of a turn a full bar takes. */
const full = 0.75;

/**
 * Renders each number as a bar around the middle, over the length it could have.
 * With one item it is a gauge. A number below zero is drawn as 0, and the table and
 * the tooltip say the real one.
 *
 * @example
 * <RadialChart label="Storage" max={100} items={[{ name: "Used", value: 72 }]}>
 *     <strong>72%</strong>
 * </RadialChart>
 * @see BarChart, which is easier to compare.
 */
export function RadialChart({
    max,
    ...props
}: RadialChartPropsType): ReactElement {
    const { items, animate = true } = props;
    const top = max ?? Math.max(...items.map(({ value }) => value));

    return (
        <RoundChart
            data-slot="radial-chart"
            {...props}
            hasTrack={max !== undefined && max > 0}
            partsOf={(width, height) => {
                const outside = Math.min(width, height) / 2 - 4;
                // The bars leave a third of the radius for what is in the middle.
                const ring = Math.min(24, (outside * 0.66) / items.length);

                return items.map((_, index) => {
                    const outer = outside - index * ring;

                    return {
                        from: 0,
                        to: full,
                        outer,
                        inner: outer - ring + 4,
                    };
                });
            }}
            draw={(parts, keys, active) =>
                parts.map((part, index) => {
                    const { value } = items[index] as ChartItemType;
                    const to = value > 0 ? full * Math.min(1, value / top) : 0;

                    return (
                        <g
                            key={index}
                            opacity={
                                active === null || active === index ? 1 : 0.5
                            }
                            className={cn(
                                chartHoverClassName("dim"),
                                animate && chartMotionClassName("shape"),
                            )}
                            style={{
                                ...chartMiddle,
                                animationDelay: chartDelay(index, parts.length),
                            }}
                        >
                            <path
                                data-slot="radial-chart-track"
                                d={ringPath(part)}
                                className="fill-muted-light"
                            />
                            <path
                                data-slot="radial-chart-bar"
                                d={ringPath({ ...part, to })}
                                fill={keys[index]?.color}
                            />
                        </g>
                    );
                })
            }
        />
    );
}
