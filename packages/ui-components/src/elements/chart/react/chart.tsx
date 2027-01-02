/**
 * The Chart: a chart of any kind, from a table of text. A Chart Node in a Page
 * document renders through it.
 */

import type { ReactElement } from "react";
import { chunk } from "@sgx4u/array";
import { chartProps } from "../core/chart-definition.js";
import { numberIn } from "linen-ui/react";
import type { ChartBasePropsType } from "./chart-frame.js";
import { BarChart } from "./bar-chart.js";
import { AreaChart, LineChart } from "./line-chart.js";
import { PieChart } from "./pie-chart.js";
import { RadarChart } from "./radar-chart.js";
import { RadialChart } from "./radial-chart.js";

/** How a Chart draws its numbers. */
type ChartKindType = "bar" | "line" | "area" | "pie" | "radial" | "radar";

/** The Props of a Chart. */
export type ChartPropsType = Pick<
    ChartBasePropsType,
    "id" | "aria-describedby"
> & {
    /** The name of the chart, shown over it: what the numbers are. */
    readonly label: string;
    /**
     * How the numbers are drawn: `bar`, `line`, `area`, `pie`, `radial` or
     * `radar`. A `pie` and a `radial` draw the first column of numbers.
     * @defaultValue `"bar"`
     */
    readonly kind?: ChartKindType | undefined;
    /** The names of the columns: that of the labels, then one for each series. */
    readonly columns: readonly string[];
    /**
     * The cells in order, row after row, as one flat list. The first cell of a row
     * is its label and the others are numbers; one that is not counts as 0.
     */
    readonly rows: readonly string[];
    /**
     * Whether only a screen reader reads the name.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
};

/** The charts that draw every series. */
const seriesCharts = {
    bar: BarChart,
    line: LineChart,
    area: AreaChart,
    radar: RadarChart,
} as const;

/** The charts that draw one number for each label. */
const roundCharts = { pie: PieChart, radial: RadialChart } as const;

/**
 * Renders the numbers of a table as a chart.
 *
 * @example
 * <Chart
 *     label="Orders"
 *     kind="line"
 *     columns={["Day", "Web", "Shop"]}
 *     rows={["Mon", "12", "7", "Tue", "18", "9"]}
 * />
 * @see BarChart, and the other charts, for numbers and looks of your own.
 */
export function Chart({
    label,
    kind = chartProps.kind.default,
    columns,
    rows,
    labelHidden = chartProps.labelHidden.default,
    ...frame
}: ChartPropsType): ReactElement {
    const body = chunk({ array: rows, size: columns.length || 1 });
    const labels = body.map(([name = ""]) => name);
    if (kind === "pie" || kind === "radial") {
        const Round = roundCharts[kind];

        return (
            <Round
                {...frame}
                label={label}
                labelHidden={labelHidden}
                items={labels.map((name, index) => ({
                    name,
                    value: numberIn(body[index]?.[1] ?? "") ?? 0,
                }))}
            />
        );
    }
    const Series = seriesCharts[kind];

    return (
        <Series
            {...frame}
            label={label}
            labelHidden={labelHidden}
            labels={labels}
            series={columns.slice(1).map((name, index) => ({
                name,
                values: body.map((row) => numberIn(row[index + 1] ?? "") ?? 0),
            }))}
        />
    );
}
