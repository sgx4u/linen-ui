/**
 * The module of the CalendarHeatmap: its days, from two lists. A CalendarHeatmap
 * Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { numberIn } from "linen-ui/react";
import {
    CalendarHeatmap,
    type CalendarHeatmapPropsType,
} from "../../../elements/chart/react/calendar-heatmap.js";

/** The Props of a `CalendarHeatmapModule`: those of a `CalendarHeatmap`, with its days as lists. */
export type CalendarHeatmapModulePropsType = Omit<
    CalendarHeatmapPropsType,
    "days"
> & {
    /** The days, such as `2027-01-04`. */
    readonly dates: readonly string[];
    /**
     * The number of each day, in the order of `dates`. A day with no number has
     * 0.
     */
    readonly values: readonly string[];
};

/**
 * Renders a CalendarHeatmap from a list of days and a list of their numbers.
 *
 * @example
 * <CalendarHeatmapModule
 *     label="Edits"
 *     dates={["2027-01-04", "2027-01-05"]}
 *     values={["3", "8"]}
 * />
 * @see {@link CalendarHeatmap} Takes the days as objects.
 */
export function CalendarHeatmapModule({
    dates,
    values,
    ...props
}: CalendarHeatmapModulePropsType): ReactElement {
    return (
        <CalendarHeatmap
            {...props}
            days={dates.map((date, place) => ({
                date,
                value: numberIn(values[place] ?? "") ?? 0,
            }))}
        />
    );
}
