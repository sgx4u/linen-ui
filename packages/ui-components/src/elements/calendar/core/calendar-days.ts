/**
 * The arithmetic of a calendar. A day is text such as `2026-12-26`, as a native
 * date field and a form have it. It has no time zone, so it is the same day
 * everywhere, and two days compare with `<`.
 */

import {
    addDuration,
    formatIsoDate,
    getWeekOfYear,
    type AddDurationArgumentsType,
    type WeekdayType,
} from "@sgx4u/date-time";

/** A day has no time zone, so it is read and written in UTC everywhere. */
const timeZone = "UTC";

/**
 * The calendar that says where a month starts: `gregorian`, `persian` for the
 * solar one of Iran, and `hijri` for the Umm al-Qura one of Saudi Arabia.
 */
export type CalendarSystemType = keyof typeof systems;

/** The name `Intl` has for each, and how many days its months have on average. */
const systems = {
    gregorian: { id: "gregory", monthDays: 30.44 },
    persian: { id: "persian", monthDays: 30.44 },
    hijri: { id: "islamic-umalqura", monthDays: 29.53 },
} as const;

/** Where a day is in its calendar. */
type DayPartsType = {
    readonly year: number;
    /** The month, from 1 to 12. */
    readonly month: number;
    /** The day of the month, from 1. */
    readonly date: number;
};

/** What reads a day in each calendar, once it is needed. */
const readers = new Map<CalendarSystemType, Intl.DateTimeFormat>();
/** What writes days, by their language, calendar and options. A new one is slow. */
const dayWriters = new Map<string, Intl.DateTimeFormat>();
/** What writes numbers, by their language. */
const numberWriters = new Map<string, Intl.NumberFormat>();

/**
 * Gives the year, the month and the day of the month of a day.
 *
 * @example
 * partsOfDay("2026-12-26", "persian"); // { year: 1405, month: 10, date: 5 }
 */
export function partsOfDay(
    day: string,
    system: CalendarSystemType = "gregorian",
): DayPartsType {
    if (system === "gregorian") {
        const [year, month, date] = day.split("-").map(Number);

        return { year, month, date } as DayPartsType;
    }

    const reader =
        readers.get(system) ??
        new Intl.DateTimeFormat("en-u-nu-latn", {
            calendar: systems[system].id,
            year: "numeric",
            month: "numeric",
            day: "numeric",
            timeZone,
        });
    readers.set(system, reader);
    const parts = reader.formatToParts(new Date(day));
    /** Reads one of the numbers. */
    const read = (type: "year" | "month" | "day"): number =>
        Number(parts.find((part) => part.type === type)?.value);

    return { year: read("year"), month: read("month"), date: read("day") };
}

/** Gives the day a duration later, or earlier for a negative one. */
function dayAfter(
    day: string,
    duration: AddDurationArgumentsType["duration"],
): string {
    const date = addDuration({ date: new Date(day), duration, timeZone });

    return formatIsoDate({ date: date as Date, timeZone }) as string;
}

/**
 * Gives the day it is for the user now.
 *
 * @example
 * currentDay(); // "2026-12-26"
 */
export function currentDay(): string {
    return formatIsoDate({ date: new Date() }) as string;
}

/**
 * Gives the day a number of days later, or earlier for a negative number.
 *
 * @example
 * addDays("2026-12-31", 1); // "2027-01-01"
 * @see {@link addMonths}
 */
export function addDays(day: string, count: number): string {
    return dayAfter(day, { days: count });
}

/**
 * Gives the first day of the month of a day.
 *
 * @example
 * monthStart("2026-12-26"); // "2026-12-01"
 */
export function monthStart(day: string, system?: CalendarSystemType): string {
    return addDays(day, 1 - partsOfDay(day, system).date);
}

/**
 * Gives the same day a number of months later, or earlier for a negative
 * number. It is the last day of a month that is too short.
 *
 * @example
 * addMonths("2026-01-31", 1); // "2026-02-28"
 * @see {@link addDays}
 */
export function addMonths(
    day: string,
    count: number,
    system: CalendarSystemType = "gregorian",
): string {
    if (system === "gregorian") return dayAfter(day, { months: count });

    // The average leads to about the middle of the right month, however far it is.
    const { date } = partsOfDay(day, system);
    const start = monthStart(
        addDays(day, Math.round(count * systems[system].monthDays) + 15 - date),
        system,
    );
    const same = addDays(start, date - 1);
    const sameStart = monthStart(same, system);

    return sameStart === start ? same : addDays(sameStart, -1);
}

/**
 * Gives how many months the second day is after the first.
 *
 * @example
 * monthsBetween("2026-12-31", "2027-01-01"); // 1
 */
export function monthsBetween(
    first: string,
    second: string,
    system?: CalendarSystemType,
): number {
    const from = partsOfDay(first, system);
    const to = partsOfDay(second, system);

    return (to.year - from.year) * 12 + to.month - from.month;
}

/**
 * Gives the day of the week, from 0 for Sunday to 6 for Saturday.
 *
 * @example
 * weekdayOf("2026-12-26"); // 6
 */
export function weekdayOf(day: string): number {
    return new Date(day).getUTCDay();
}

/**
 * Gives the six weeks a calendar draws for a month, each from `weekStart`: 1 for
 * Monday to 7 for Sunday. A place before the first day or after the last one is
 * `null`.
 *
 * It is always six weeks, so the calendar has one height.
 *
 * @example
 * monthWeeks("2026-12-26", 1)[0];
 * // [null, "2026-12-01", "2026-12-02", …]
 */
export function monthWeeks(
    day: string,
    weekStart: number,
    system?: CalendarSystemType,
): readonly (readonly (string | null)[])[] {
    const start = monthStart(day, system);
    const before = (weekdayOf(start) - weekStart + 7) % 7;

    return Array.from({ length: 6 }, (_, week) =>
        Array.from({ length: 7 }, (_, weekday) => {
            const one = addDays(start, week * 7 + weekday - before);

            return monthsBetween(start, one, system) === 0 ? one : null;
        }),
    );
}

/**
 * Gives the number of a week in the Gregorian year. A week that starts on Monday
 * counts as ISO 8601 does, and any other one so that January 1 is in week 1.
 *
 * @example
 * weekNumberOf("2026-12-26", 1); // 52
 */
export function weekNumberOf(day: string, weekStart: number): number {
    return getWeekOfYear({
        date: new Date(day),
        timeZone,
        weekStartsOn: weekStart as WeekdayType,
        minimumDaysInFirstWeek: weekStart === 1 ? 4 : 1,
    }) as number;
}

/**
 * Gives the day a key goes to in a calendar, or `undefined` when it does not
 * move there.
 *
 * The arrows go one day or one week on, Home and End to the ends of the week, and
 * Page Up and Page Down one month, or one year with Shift.
 *
 * @example
 * dayOfKey({ key: "ArrowDown", day: "2026-12-26", weekStart: 7 });
 * // "2027-01-02"
 */
export function dayOfKey(input: {
    /** The `key` of the event. */
    readonly key: string;
    /** The day the user is on. */
    readonly day: string;
    /** The first day of the week, from 1 for Monday to 7 for Sunday. */
    readonly weekStart: number;
    /**
     * Whether Shift is held.
     *
     * @defaultValue `false`
     */
    readonly shiftKey?: boolean;
    /**
     * Whether the page reads right to left, so the left arrow goes on.
     *
     * @defaultValue `false`
     */
    readonly rightToLeft?: boolean;
    /**
     * The calendar that says how long a month is.
     *
     * @defaultValue `"gregorian"`
     */
    readonly system?: CalendarSystemType;
}): string | undefined {
    const { key, day, weekStart, shiftKey = false, rightToLeft } = input;
    const weekday = (weekdayOf(day) - weekStart + 7) % 7;
    const forward = rightToLeft === true ? -1 : 1;
    const days: Record<string, number> = {
        ArrowRight: forward,
        ArrowLeft: -forward,
        ArrowDown: 7,
        ArrowUp: -7,
        Home: -weekday,
        End: 6 - weekday,
    };
    const months: Record<string, number> = { PageDown: 1, PageUp: -1 };
    const byDays = days[key];
    if (byDays !== undefined) return addDays(day, byDays);

    const byMonths = months[key];

    return byMonths === undefined
        ? undefined
        : addMonths(day, byMonths * (shiftKey ? 12 : 1), input.system);
}

/**
 * Writes a day, or a day with a time such as `2026-12-26T14:30`, in the words of
 * a language.
 *
 * @example
 * formatDay("2026-12-26", "en", { dateStyle: "long" }); // "December 26, 2026"
 */
export function formatDay(
    day: string,
    locale: string,
    options: Intl.DateTimeFormatOptions,
    system: CalendarSystemType = "gregorian",
): string {
    const moment = new Date(day.includes("T") ? `${day}Z` : `${day}T00:00:00Z`);

    const key = `${locale} ${system} ${JSON.stringify(options)}`;
    const writer =
        dayWriters.get(key) ??
        new Intl.DateTimeFormat(locale, {
            ...options,
            // Some languages have another calendar of their own.
            calendar: systems[system].id,
            timeZone,
        });
    dayWriters.set(key, writer);

    return writer.format(moment);
}

/**
 * Writes the number of a day or a year with the digits of a language.
 *
 * @example
 * formatNumber(1405, "fa"); // "۱۴۰۵"
 */
export function formatNumber(value: number, locale: string): string {
    const writer =
        numberWriters.get(locale) ??
        new Intl.NumberFormat(locale, { useGrouping: false });
    numberWriters.set(locale, writer);

    return writer.format(value);
}
