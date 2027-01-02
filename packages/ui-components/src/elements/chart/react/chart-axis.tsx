/** What the bar, line and area charts share: their series and their axis. */

import type { ReactElement } from "react";
import { axisTicks } from "../core/chart-shapes.js";
import { chartColor, chartDash } from "../core/chart-definition.js";
import type {
    ChartBasePropsType,
    ChartKeyType,
    ChartFramePropsType,
} from "./chart-frame.js";
import { plainNumber } from "./chart-frame.js";

/** One set of numbers of a chart, one for each label. */
export type ChartSeriesType = {
    /** What the numbers are. */
    readonly name: string;
    /** The numbers, in the order of the labels. */
    readonly values: readonly number[];
    /** The color, as a CSS value, in place of the next one of the theme. */
    readonly color?: string | undefined;
};

/** The Props of a chart with one or more series over the same labels. */
export type SeriesChartPropsType = ChartBasePropsType & {
    /** The names along the axis. Each is there once. */
    readonly labels: readonly string[];
    /** The sets of numbers. */
    readonly series: readonly ChartSeriesType[];
    /**
     * The height of the drawing, in pixels.
     * @defaultValue `240`
     */
    readonly height?: number | undefined;
};

/** The box inside the axis, in pixels. */
export type ChartAreaType = {
    /** Its left edge. */
    readonly left: number;
    /** Its right edge. */
    readonly right: number;
    /** Its top edge. */
    readonly top: number;
    /** Its bottom edge. */
    readonly bottom: number;
};

/** A line of the axis across a chart. */
export type ChartLineType = {
    /** Where it is, along the axis of the numbers. */
    readonly at: number;
    /** The number beside it. */
    readonly text: string;
};

/** The width of one letter of the axis, which is a little more than its real one. */
const letter = 7;

/**
 * Gives the color of each series.
 *
 * @example
 * keysOf([{ name: "Visits", values: [1] }]);
 */
export function keysOf(
    items: readonly {
        readonly name: string;
        readonly color?: string | undefined;
    }[],
): readonly ChartKeyType[] {
    return items.map(({ name, color }, index) => ({
        name,
        color: color ?? chartColor(index),
    }));
}

/**
 * Gives the color and the dashes of each series that is drawn as a line.
 *
 * @example
 * lineKeysOf([{ name: "Visits", values: [1] }]);
 * @see {@link keysOf} Gives those of series that are not lines.
 */
export function lineKeysOf(
    series: readonly ChartSeriesType[],
): readonly ChartKeyType[] {
    return keysOf(series).map((key, index) => ({
        ...key,
        dash: chartDash(index),
    }));
}

/**
 * Gives the Props of the frame of a chart with series: its legend and its table.
 * `keys` is what the legend shows, such as the lines of a line chart.
 *
 * @example
 * <ChartFrame {...frameOf(props)}>…</ChartFrame>
 */
export function frameOf(
    props: SeriesChartPropsType,
    keys: readonly ChartKeyType[] = keysOf(props.series),
): ChartFramePropsType {
    const { labels, series, formatValue = plainNumber } = props;

    return {
        label: props.label,
        labelHidden: props.labelHidden,
        empty: props.empty,
        animate: props.animate,
        className: props.className,
        id: props.id,
        "aria-describedby": props["aria-describedby"],
        legend: (props.showLegend ?? series.length > 1) ? keys : [],
        columns: ["", ...series.map(({ name }) => name)],
        // Labels alone are no numbers, so the frame says that it is empty.
        rows:
            series.length === 0
                ? []
                : labels.map((label, index) => [
                      label,
                      ...series.map(({ values }) =>
                          formatValue(values[index] ?? 0),
                      ),
                  ]),
    };
}

/**
 * Gives the numbers of an axis, the space their text takes, and where a number
 * goes between two edges.
 *
 * @example
 * const { at, room } = scaleOf([12, 87], String);
 */
export function scaleOf(
    values: readonly number[],
    formatValue: (value: number) => string,
): {
    /** The numbers, from low to high. */
    readonly ticks: readonly number[];
    /** The width of the longest one, in pixels. */
    readonly room: number;
    /** Gives the place of a number between the place of the lowest and the highest. */
    readonly at: (value: number, from: number, to: number) => number;
} {
    const ticks = axisTicks(values);
    const low = ticks[0] as number;
    const high = ticks.at(-1) as number;

    return {
        ticks,
        room:
            Math.max(...ticks.map((tick) => formatValue(tick).length)) *
                letter +
            8,
        at: (value, from, to) =>
            from + ((value - low) / (high - low)) * (to - from),
    };
}

/** A label under a chart. */
type ChartLabelType = {
    /** Its index in all labels. */
    readonly index: number;
    /** Where it is from the left, by its `anchor`. */
    readonly x: number;
    /** Which part of it is there. */
    readonly anchor: "start" | "middle" | "end";
    /** Its left edge. */
    readonly left: number;
    /** Its right edge. */
    readonly right: number;
};

/**
 * Gives the labels that are shown, every one or every few, so two never touch. A
 * label is under its point, or starts or ends at the edge of the chart when it
 * would go past it.
 *
 * @example
 * labelsUnder(["May", "June"], area, (index) => 40 + index * 80);
 */
function labelsUnder(
    labels: readonly string[],
    area: ChartAreaType,
    xOf: (index: number) => number,
): readonly ChartLabelType[] {
    const longest = Math.max(...labels.map((label) => label.length)) * letter;
    const space = (area.right - area.left) / labels.length;

    /** Gives the place of one label. */
    function placeOf(index: number): ChartLabelType {
        const width = (labels[index] as string).length * letter;
        const x = xOf(index);
        const left = x - width / 2;
        const right = x + width / 2;

        if (left < 0) {
            return { index, x: 0, anchor: "start", left: 0, right: width };
        }
        if (right > area.right) {
            return {
                index,
                x: area.right,
                anchor: "end",
                left: area.right - width,
                right: area.right,
            };
        }

        return { index, x, anchor: "middle", left, right };
    }

    for (let step = Math.max(1, Math.ceil((longest + 8) / space)); ; step++) {
        const places = labels
            .map((_, index) => index)
            .filter((index) => index % step === 0)
            .map(placeOf);

        // A label at an edge is closer to the one beside it.
        if (
            places.every(
                ({ left }, place) =>
                    place === 0 ||
                    left - (places[place - 1] as ChartLabelType).right >= 8,
            )
        ) {
            return places;
        }
    }
}

/**
 * Renders the lines across a chart with their numbers, and the labels under it.
 *
 * @example
 * <ChartAxis area={area} lines={lines} labels={names} xOf={(index) => index * 40} />
 */
export function ChartAxis({
    area,
    lines,
    labels,
    xOf,
    showGrid,
}: {
    /** The box the chart is drawn in. */
    readonly area: ChartAreaType;
    /** The lines, by their distance from the top. */
    readonly lines: readonly ChartLineType[];
    /** The names under the chart. */
    readonly labels: readonly string[];
    /** Gives the middle of a name from its index. */
    readonly xOf: (index: number) => number;
    /** Whether the lines are drawn. */
    readonly showGrid: boolean;
}): ReactElement {
    return (
        <g
            data-slot="chart-axis"
            className="fill-muted-foreground stroke-muted-light text-xs"
        >
            {lines.map(({ at, text }) => (
                <g key={at}>
                    {showGrid && (
                        <line x1={area.left} x2={area.right} y1={at} y2={at} />
                    )}
                    <text
                        x={area.left - 8}
                        y={at}
                        dy="0.32em"
                        textAnchor="end"
                        stroke="none"
                    >
                        {text}
                    </text>
                </g>
            ))}
            {labelsUnder(labels, area, xOf).map(({ index, x, anchor }) => (
                <text
                    key={index}
                    x={x}
                    y={area.bottom + 18}
                    textAnchor={anchor}
                    stroke="none"
                >
                    {labels[index]}
                </text>
            ))}
        </g>
    );
}
