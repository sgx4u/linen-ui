/**
 * The days a picker takes: those a user types, in words such as `tomorrow`, and the
 * one for a time that is chosen before a day.
 */

import {
    formatIsoDate,
    parseNaturalDate,
    parseNaturalDateRange,
} from "@sgx4u/date-time";
import { addDays } from "../../calendar/core/calendar-days.js";

/** What limits the days that can be chosen. */
type DayLimitsType = {
    readonly min?: string | undefined;
    readonly max?: string | undefined;
    readonly isDayDisabled?: ((day: string) => boolean) | undefined;
};

/** Moves a minute to the nearest step, in the same hour. */
function steppedMinute(minute: number, step: number): number {
    return Math.min(Math.round(minute / step), Math.floor(59 / step)) * step;
}

/** Says whether a day can be chosen. */
function isAllowed(
    day: string,
    { min, max, isDayDisabled }: DayLimitsType,
): boolean {
    return (
        (min === undefined || day >= min) &&
        (max === undefined || day <= max) &&
        isDayDisabled?.(day) !== true
    );
}

/**
 * Gives the first day that can be chosen: a day itself, or else the nearest one
 * after it, or else the nearest one before it. It looks a year each way, and gives
 * `undefined` when all of those are refused.
 *
 * @example
 * nearestAllowedDay("2026-12-27", { max: "2026-12-27", isDayDisabled: isSunday }); // "2026-12-26"
 */
export function nearestAllowedDay(
    day: string,
    limits: DayLimitsType,
): string | undefined {
    for (const step of [1, -1]) {
        for (let count = 0; count <= 365; count += 1) {
            const next = addDays(day, count * step);
            if (isAllowed(next, limits)) return next;
        }
    }

    return undefined;
}

/**
 * Reads an English phrase as a day and a time, or gives `undefined` when it is
 * none or cannot be chosen. The time is `undefined` for a phrase that names none,
 * and its minute goes to the nearest step of a `minuteStep` that is given.
 *
 * @example
 * readTypedDay("tomorrow at 5pm", {}); // { day: "2026-12-27", time: "17:00" }
 * readTypedDay("tomorrow", {}); // { day: "2026-12-27", time: undefined }
 */
export function readTypedDay(
    text: string,
    {
        minuteStep = 1,
        ...limits
    }: DayLimitsType & {
        /** How many minutes one step has. */
        readonly minuteStep?: number | undefined;
    },
): { readonly day: string; readonly time: string | undefined } | undefined {
    const date = parseNaturalDate({ text });
    if (date === undefined) return undefined;

    const day = formatIsoDate({ date }) as string;
    /** Writes the hour and a minute. */
    const timeAt = (minute: number): string =>
        [date.getHours(), minute]
            .map((part) => String(part).padStart(2, "0"))
            .join(":");

    // A phrase such as "in 3 days" has the time of now, and "tomorrow" midnight,
    // but neither names it. One that names a time takes no other time, and neither
    // does one such as "next month", which is at midnight.
    const hasTime =
        /^\s*(?:now|tonight)\s*$/i.test(text) ||
        (parseNaturalDate({ text: `${text} at 1pm` }) === undefined &&
            (timeAt(date.getMinutes()) !== "00:00" ||
                !/(?:week|weekend|month|quarter|year)\s*$/i.test(text)));

    return isAllowed(day, limits)
        ? {
              day,
              time: hasTime
                  ? timeAt(steppedMinute(date.getMinutes(), minuteStep))
                  : undefined,
          }
        : undefined;
}

/**
 * Reads an English phrase as the first and the last day of a range. One day is a
 * range too.
 *
 * @example
 * readTypedRange("Dec 24-26", {}); // ["2026-12-24", "2026-12-26"]
 */
export function readTypedRange(
    text: string,
    limits: DayLimitsType,
): readonly [from: string, to: string] | undefined {
    const range = parseNaturalDateRange({ text });
    if (range === undefined) {
        const one = readTypedDay(text, limits);

        return one && [one.day, one.day];
    }

    const from = formatIsoDate({ date: range.start }) as string;
    // The range ends as the day after its last one starts.
    const to = formatIsoDate({
        date: new Date(range.end.getTime() - 1),
    }) as string;

    return isAllowed(from, limits) && isAllowed(to, limits)
        ? [from, to]
        : undefined;
}
