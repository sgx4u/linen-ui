/** A number for each day as a calendar of colored squares. */

import type { ReactElement } from "react";
import {
    getMonthNames,
    getWeekdayNames,
    type WeekdayType,
} from "@sgx4u/date-time";
import { heatmapPartClassName } from "../core/heatmap-classes.js";
import { heatLevel, heatmapWeeks } from "../core/heatmap-days.js";
import { plainNumber } from "./chart-frame.js";
import { HeatmapFrame, type HeatmapBasePropsType } from "./heatmap-frame.js";

/** The number of one day. */
export type HeatmapDayType = {
    /** The day, as `YYYY-MM-DD`. */
    readonly date: string;
    /** The number, from 0. */
    readonly value: number;
};

/** The Props of a `CalendarHeatmap`. */
export type CalendarHeatmapPropsType = HeatmapBasePropsType & {
    /** The days with a number. A day in the range without one counts as 0. */
    readonly days: readonly HeatmapDayType[];
    /**
     * The first day shown, as `YYYY-MM-DD`.
     * @defaultValue The earliest of `days`.
     */
    readonly start?: string | undefined;
    /**
     * The last day shown, as `YYYY-MM-DD`.
     * @defaultValue The latest of `days`.
     */
    readonly end?: string | undefined;
    /**
     * The first day of a week and the top row, from 1 for Monday to 7 for Sunday.
     * @defaultValue `1`
     */
    readonly weekStart?: number | undefined;
    /**
     * The language of the month names, weekdays and dates.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
};

/**
 * Renders a number for each day as a calendar: a column for each week, a row for
 * each weekday and the months over them. A day with a number over 0 is colored,
 * from faint to strong. When it is wider than its place it scrolls
 * inside itself, from the latest days.
 *
 * It is one Tab stop: up and down move a day, left and right a week.
 *
 * @example
 * <CalendarHeatmap
 *     label="Edits each day"
 *     days={[{ date: "2026-03-02", value: 4 }]}
 *     start="2026-03-01"
 *     end="2026-05-31"
 * />
 * @see Heatmap
 */
export function CalendarHeatmap({
    days,
    start,
    end,
    weekStart = 1,
    locale = "en",
    valueName = "",
    formatValue = plainNumber,
    ...props
}: CalendarHeatmapPropsType): ReactElement {
    const sorted = days.map(({ date }) => date).sort();
    const from = start ?? sorted[0];
    const to = end ?? sorted.at(-1);
    const { weeks, months } =
        from === undefined || to === undefined
            ? { weeks: [], months: [] }
            : heatmapWeeks(from, to, weekStart);
    const byDate = new Map(days.map(({ date, value }) => [date, value]));
    // A day that is not shown does not make the others fainter.
    const high = Math.max(
        0,
        ...weeks.flat().map((date) => byDate.get(date ?? "") ?? 0),
    );
    const monthNames = getMonthNames({ locale, width: "short" }) as string[];
    const shortNames = getWeekdayNames({
        locale,
        width: "short",
        weekStartsOn: weekStart as WeekdayType,
    }) as string[];
    const longNames = getWeekdayNames({
        locale,
        width: "long",
        weekStartsOn: weekStart as WeekdayType,
    }) as string[];
    const dates = new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        // The months over the days are of this one, in every language.
        calendar: "gregory",
        timeZone: "UTC",
    });

    return (
        <HeatmapFrame
            data-slot="calendar-heatmap"
            {...props}
            valueName={valueName}
            calendar
            head={
                <tr data-slot="heatmap-row">
                    <td data-slot="heatmap-corner" />
                    {months.map((month) => (
                        <th
                            data-slot="heatmap-column-header"
                            key={month.key}
                            scope="colgroup"
                            colSpan={month.weeks}
                            className={heatmapPartClassName("monthHeader")}
                        >
                            {/* One week is too narrow for the name. */}
                            <span
                                className={
                                    month.weeks < 2 ? "sr-only" : undefined
                                }
                            >
                                {monthNames[month.month - 1]}
                            </span>
                        </th>
                    ))}
                </tr>
            }
            lines={
                weeks.length === 0
                    ? []
                    : longNames.map((name, row) => ({
                          header: (
                              <>
                                  <span aria-hidden="true">
                                      {[0, 2, 4].includes(row)
                                          ? shortNames[row]
                                          : ""}
                                  </span>
                                  <span className="sr-only">{name}</span>
                              </>
                          ),
                          cells: weeks.map((week) => {
                              const date = week[row];
                              if (date === null || date === undefined) {
                                  return null;
                              }
                              const value = byDate.get(date) ?? 0;
                              const title = dates.format(new Date(date));
                              const text = formatValue(value);

                              return {
                                  level:
                                      value > 0 ? heatLevel(value, 0, high) : 0,
                                  value: text,
                                  title,
                                  name: `${title}: ${text} ${valueName}`,
                                  shown: false,
                              };
                          }),
                      }))
            }
        />
    );
}
