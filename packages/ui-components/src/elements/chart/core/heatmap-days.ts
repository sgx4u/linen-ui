/**
 * The arithmetic of a heatmap: the level of a number, and the weeks of a
 * calendar. A day is text such as `2026-12-31`. It has no time zone, so it is
 * the same day everywhere.
 */

import {
    addDuration,
    listDatesInInterval,
    formatIsoDate,
} from "@sgx4u/date-time";

/** A day has no time zone, so it is read and written in UTC everywhere. */
const timeZone = "UTC";

/** The weeks of a calendar, and the months over them. */
export type HeatmapWeeksType = {
    /** The weeks, each with seven days. A day outside the range is `null`. */
    readonly weeks: readonly (readonly (string | null)[])[];
    /** The months in order: each with its number from 1 and how many weeks. */
    readonly months: readonly {
        readonly key: string;
        readonly month: number;
        readonly weeks: number;
    }[];
};

/**
 * Gives the level of a number from 1 to 4, between the lowest and the highest.
 *
 * @example
 * heatLevel(5, 0, 8); // 3
 */
export function heatLevel(value: number, low: number, high: number): number {
    if (high === low) return 1;

    return Math.max(1, Math.ceil(((value - low) / (high - low)) * 4));
}

/**
 * Gives the days from `start` to `end` as weeks, for a calendar with a column for
 * each week. A week is under the month of its first day in the range, and starts
 * on `weekStart`: 1 for Monday to 7 for Sunday.
 *
 * @example
 * heatmapWeeks("2026-01-01", "2026-01-31", 1).weeks.length; // 5
 */
export function heatmapWeeks(
    start: string,
    end: string,
    weekStart: number,
): HeatmapWeeksType {
    // The list leaves out its end, so it ends a day later.
    const after = addDuration({
        date: new Date(end),
        duration: { days: 1 },
        timeZone,
    }) as Date;
    const dates = listDatesInInterval({ start, end: after, timeZone }) ?? [];
    const first = dates[0];
    const lead =
        first === undefined
            ? 0
            : // Sunday is 0 here and 7 as a weekday, which is the same in 7.
              (first.getUTCDay() - weekStart + 7) % 7;
    const days: (string | null)[] = [
        ...Array.from({ length: lead }, () => null),
        ...dates.map((date) => formatIsoDate({ date, timeZone }) as string),
    ];
    const weeks = Array.from(
        { length: Math.ceil(days.length / 7) },
        (_, week) =>
            Array.from({ length: 7 }, (_, day) => days[week * 7 + day] ?? null),
    );
    const months: { key: string; month: number; weeks: number }[] = [];
    for (const week of weeks) {
        const day = week.find((date) => date !== null) as string;
        const key = day.slice(0, 7);
        const last = months.at(-1);
        if (last?.key === key) last.weeks += 1;
        else months.push({ key, month: Number(day.slice(5, 7)), weeks: 1 });
    }

    return { weeks, months };
}
