/**
 * Where the events of an EventCalendar are drawn. A day is text such as
 * `2027-01-04`, and a moment is read on the wall clock of one time zone, so a
 * day with a clock change stays one column of the grid.
 */

import {
    assignIntervalLanes,
    createDate,
    createMonthCalendarGrid,
    formatIsoDate,
    getDateParts,
    toDate,
    type MonthCalendarGridType,
    type WeekdayType,
} from "@sgx4u/date-time";

/** A color of an event: a tone of the theme. */
export type EventCalendarColorType =
    "primary" | "secondary" | "success" | "warn" | "danger" | "muted";

/** One event of an EventCalendar. */
export type EventCalendarEventDataType<DetailsType = unknown> = {
    /** What tells it from the others. */
    readonly id: string;
    /** Its name. */
    readonly title: string;
    /**
     * When it starts: a `Date`, a day such as `2027-01-04`, or an ISO date and
     * time. One with no offset is a time in the `timeZone` of the calendar.
     */
    readonly start: Date | string;
    /**
     * When it ends. A moment is not part of it, and a day of an all-day event is
     * its last day. Left out, it takes its one day, or an hour.
     */
    readonly end?: Date | string | undefined;
    /**
     * Whether it takes whole days.
     * @defaultValue `false`
     */
    readonly allDay?: boolean | undefined;
    /**
     * The tone of the theme it is drawn in.
     * @defaultValue `"primary"`
     */
    readonly color?: EventCalendarColorType | undefined;
    /** The page it leads to, which makes it a link. */
    readonly href?: string | undefined;
    /** Anything of the app about it. */
    readonly details?: DetailsType | undefined;
};

/** An event with its moments and its days read in a time zone. */
export type PlacedEventType = {
    /** The event as the app gave it. */
    readonly event: EventCalendarEventDataType;
    /** When it starts, in Unix milliseconds. */
    readonly start: number;
    /** When it ends, in Unix milliseconds, which is not part of it. */
    readonly end: number;
    /** Its first day. */
    readonly firstDay: string;
    /** Its last day. */
    readonly lastDay: string;
};

/** An event on its row of one week. */
export type WeekBarType = {
    /** The event. */
    readonly item: PlacedEventType;
    /** The column it starts in, from 0. */
    readonly from: number;
    /** The column it ends in. */
    readonly to: number;
    /** The row under the number of the day, from 0. */
    readonly lane: number;
    /** Whether it started in an earlier week. */
    readonly continuesBefore: boolean;
    /** Whether it goes on in a later week. */
    readonly continuesAfter: boolean;
};

/** An event in the column of a day. */
export type TimeBlockType = {
    /** The event. */
    readonly item: PlacedEventType;
    /** Where it starts, from 0 at the first hour to 1 at the last. */
    readonly top: number;
    /** How much of the column it takes. */
    readonly height: number;
    /** Its place among the events beside it, from 0. */
    readonly lane: number;
    /** How many events share the width. */
    readonly laneCount: number;
};

const utc = "UTC";
const hourLength = 3_600_000;
const dayLength = 86_400_000;
/** The fewest minutes a block is drawn as, so that its name fits. */
const shortest = 30;

/** Gives the Unix time of the start of a day in UTC. */
function utcOf(day: string): number {
    return Date.parse(`${day}T00:00:00Z`);
}

/**
 * Gives the day a moment is on in a time zone.
 *
 * @example
 * dayIn(new Date("2027-01-04T23:00:00Z"), "Asia/Kolkata"); // "2027-01-05"
 */
export function dayIn(moment: Date | number, timeZone: string): string {
    return formatIsoDate({ date: moment, timeZone }) as string;
}

/**
 * Gives the moment an hour of a day starts in a time zone. An hour a clock
 * change skips moves on by the gap.
 *
 * @example
 * momentOf("2027-01-04", 9, "Asia/Kolkata"); // 2027-01-04T03:30:00.000Z
 */
export function momentOf(day: string, hour: number, timeZone: string): Date {
    const [year, month, date] = day.split("-").map(Number) as [
        number,
        number,
        number,
    ];

    return createDate({
        year,
        month,
        day: date,
        hour,
        timeZone,
    }) as Date;
}

/**
 * Gives the hour and the minute of a moment on the wall clock, in minutes from
 * midnight.
 *
 * @example
 * minutesIn(new Date("2027-01-04T03:45:00Z").getTime(), "Asia/Kolkata"); // 555
 */
export function minutesIn(moment: number, timeZone: string): number {
    const { hour, minute } = getDateParts({
        date: moment,
        timeZone,
    }) as { hour: number; minute: number };

    return hour * 60 + minute;
}

/**
 * Reads the events in a time zone, in the order they start, the longer one first.
 * An event whose moments are not dates is left out.
 *
 * @example
 * placeEvents(
 *     [{ id: "1", title: "Review", start: "2027-01-04", end: "2027-01-05", allDay: true }],
 *     "UTC",
 * )[0]?.lastDay; // "2027-01-05"
 */
export function placeEvents(
    events: readonly EventCalendarEventDataType[],
    timeZone: string,
): PlacedEventType[] {
    const placed = events.flatMap((event): PlacedEventType[] => {
        const allDay = event.allDay === true;
        const { start: from, end: to } = event;
        const start = readMoment(from, timeZone);
        if (start === undefined) return [];

        const last =
            to === undefined
                ? start + (allDay ? 0 : hourLength)
                : readMoment(to, timeZone);
        if (last === undefined) return [];

        // The last day of an all-day event is a part of it.
        const wholeDay =
            allDay &&
            (to === undefined || (typeof to === "string" && !to.includes("T")));
        const end = wholeDay
            ? momentOf(
                  addDaysUtc(dayIn(last, timeZone), 1),
                  0,
                  timeZone,
              ).getTime()
            : Math.max(last, start);
        const firstDay = dayIn(start, timeZone);
        const lastDay = dayIn(Math.max(end - 1, start), timeZone);

        return [{ event, start, end, firstDay, lastDay }];
    });

    return placed.sort(
        (one, other) => one.start - other.start || other.end - one.end,
    );
}

/** A day such as `2027-01-04`, with or without a time that has no offset. */
const wallClock =
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;

/**
 * Gives the moment of a `Date` or of text, in milliseconds, or `undefined` for
 * text that is no date. A day is its midnight, and a time with no offset is one
 * on the wall clock of the time zone.
 */
function readMoment(
    value: Date | string,
    timeZone: string,
): number | undefined {
    const wall = typeof value === "string" ? wallClock.exec(value) : null;
    if (wall === null) return toDate({ date: value, timeZone })?.getTime();

    const [year, month, day, hour, minute] = wall
        .slice(1)
        .map((part = "0") => Number(part)) as [
        number,
        number,
        number,
        number,
        number,
    ];

    return createDate({ year, month, day, hour, minute, timeZone })?.getTime();
}

/** Gives the year, the month and the day of text such as `2027-01-04`. */
function partsOfText(day: string): {
    year: number;
    month: number;
    day: number;
} {
    const [year, month, date] = day.split("-").map(Number) as [
        number,
        number,
        number,
    ];

    return { year, month, day: date };
}

/** Gives the day a number of days later. */
function addDaysUtc(day: string, count: number): string {
    return new Date(utcOf(day) + count * dayLength).toISOString().slice(0, 10);
}

/**
 * Whether an event is drawn as a bar across days rather than at its time.
 *
 * @example
 * isLong(placedEvent); // true for whole days and for a day or more
 */
export function isLong(item: PlacedEventType): boolean {
    return item.event.allDay === true || item.end - item.start >= dayLength;
}

/**
 * Gives the events that are on a day.
 *
 * @example
 * eventsOfDay(placed, "2027-01-04");
 */
export function eventsOfDay(
    items: readonly PlacedEventType[],
    day: string,
): PlacedEventType[] {
    return items.filter((item) => item.firstDay <= day && item.lastDay >= day);
}

/**
 * Gives the weeks of a month, each of seven days, the days of the neighbouring
 * months with them.
 *
 * @example
 * weeksOfMonth("2027-01-15", 1)[0]?.[0]; // "2026-12-28"
 */
export function weeksOfMonth(day: string, weekStart: number): string[][] {
    const { year, month } = partsOfText(day);
    // A day always has a month, so there is always a grid.
    const { weeks } = createMonthCalendarGrid({
        year,
        month,
        timeZone: utc,
        weekStartsOn: weekStart as WeekdayType,
    }) as MonthCalendarGridType;

    return weeks.map((week) => week.days.map(({ date }) => dayIn(date, utc)));
}

/**
 * Gives the seven days of the week of a day.
 *
 * @example
 * daysOfWeek("2027-01-06", 1)[0]; // "2027-01-04"
 */
export function daysOfWeek(day: string, weekStart: number): string[] {
    // Monday is 1 and Sunday 7.
    const weekday = new Date(utcOf(day)).getUTCDay() || 7;
    const first = addDaysUtc(day, -((weekday - weekStart + 7) % 7));

    return Array.from({ length: 7 }, (_, index) => addDaysUtc(first, index));
}

/**
 * Places the events of one row of days on lanes, so that no two meet. Of those
 * that start on one day, the long ones take the upper lanes.
 *
 * @example
 * barsOfWeek(placed, daysOfWeek("2027-01-06", 1));
 */
export function barsOfWeek(
    items: readonly PlacedEventType[],
    days: readonly string[],
): WeekBarType[] {
    const first = days[0] as string;
    const last = days[days.length - 1] as string;
    const shown = items
        .filter((item) => item.firstDay <= last && item.lastDay >= first)
        .sort((one, other) => Number(isLong(other)) - Number(isLong(one)));
    const columns = shown.map((item) => ({
        from: Math.max(days.indexOf(item.firstDay), 0),
        to: item.lastDay > last ? days.length - 1 : days.indexOf(item.lastDay),
    }));
    // The lanes follow the order of the starts, so events of one day keep their
    // order by giving each a later moment within its first day.
    const lanes = assignIntervalLanes({
        intervals: columns.map(({ from, to }, index) => ({
            start: new Date(utcOf(days[from] as string) + index),
            end: new Date(utcOf(days[to] as string) + dayLength),
        })),
    }) as { lane: number }[];

    return shown.map((item, index) => ({
        item,
        ...(columns[index] as { from: number; to: number }),
        lane: (lanes[index] as { lane: number }).lane,
        continuesBefore: item.firstDay < first,
        continuesAfter: item.lastDay > last,
    }));
}

/**
 * Places the timed events of a day in its column, between the first and the last
 * hour. The part of an event outside them is cut off, and events that meet share
 * the width. An event of a day or more is not placed.
 *
 * @example
 * blocksOfDay({
 *     items: placed,
 *     day: "2027-01-04",
 *     hours: [8, 18],
 *     timeZone: "UTC",
 * });
 */
export function blocksOfDay({
    items,
    day,
    hours: [firstHour, lastHour],
    timeZone,
}: {
    /** The events. */
    readonly items: readonly PlacedEventType[];
    /** The day of the column. */
    readonly day: string;
    /** The first and the last hour of the column, from 0 to 24. */
    readonly hours: readonly [number, number];
    /** The time zone of the hours. */
    readonly timeZone: string;
}): TimeBlockType[] {
    const low = firstHour * 60;
    const high = lastHour * 60;
    const spans = eventsOfDay(items, day)
        .filter((item) => !isLong(item))
        .flatMap((item) => {
            const from =
                item.firstDay === day ? minutesIn(item.start, timeZone) : 0;
            const wall =
                dayIn(item.end, timeZone) === day
                    ? minutesIn(item.end, timeZone)
                    : 1440;
            // A clock that went back can end an event before its start.
            const to =
                wall > from || item.end === item.start
                    ? wall
                    : from + (item.end - item.start) / 60_000;
            const top = Math.max(from, low);
            const bottom = Math.min(
                Math.max(to, top + shortest),
                Math.max(high, top),
            );

            return from >= high || (from < low && to <= low) || bottom <= top
                ? []
                : [{ item, top, bottom }];
        });
    const lanes = assignIntervalLanes(
        spans.map(({ top, bottom }) => ({
            start: new Date(top * 60_000),
            end: new Date(bottom * 60_000),
        })),
    ) as { lane: number; laneCount: number }[];
    const length = high - low;

    return spans.map(({ item, top, bottom }, index) => ({
        item,
        top: (top - low) / length,
        height: (bottom - top) / length,
        ...(lanes[index] as { lane: number; laneCount: number }),
    }));
}
