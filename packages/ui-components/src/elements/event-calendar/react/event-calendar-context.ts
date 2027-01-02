/**
 * What the root of an EventCalendar shares with its Parts, and the words it
 * writes about days and moments.
 */

import { createContext, useContext, type Context, type ReactNode } from "react";
import { formatDay } from "../../calendar/core/calendar-days.js";
import type {
    EventCalendarLabelsType,
    EventCalendarViewType,
} from "../core/event-calendar-definition.js";
import type {
    EventCalendarEventDataType,
    PlacedEventType,
} from "../core/event-layout.js";

/** The time a press of an empty day or hour gives. */
export type EventCalendarSlotType = {
    /** When it starts. */
    readonly start: Date;
    /** When it ends, which is not part of it. */
    readonly end: Date;
    /** Whether it is a whole day. */
    readonly allDay: boolean;
};

/** What an EventCalendar shares with its Parts. */
export type EventCalendarSharedType = {
    /** The events, read in the time zone. */
    readonly items: readonly PlacedEventType[];
    readonly view: EventCalendarViewType;
    /** Shows another view. */
    readonly setView: (view: EventCalendarViewType) => void;
    /** The chosen day, which says what is shown. */
    readonly date: string;
    /** Goes to another day. */
    readonly setDate: (date: string) => void;
    /** Today in the time zone, or an empty string until it is known. */
    readonly today: string;
    /** The moment of now, in Unix milliseconds, or 0 until it is known. */
    readonly now: number;
    /** The time zone of the days and hours. */
    readonly timeZone: string;
    /** The language of the names. */
    readonly locale: string;
    /** The first day of the week, from 1 for Monday to 7 for Sunday. */
    readonly weekStart: number;
    /** The first and the last hour of a week and a day. */
    readonly hours: readonly [number, number];
    /** The rows of events a day of the month has. */
    readonly maxEvents: number;
    /** The words it says. */
    readonly labels: EventCalendarLabelsType;
    /** Runs with the event the user presses. */
    readonly onEventClick:
        ((event: EventCalendarEventDataType) => void) | undefined;
    /** Runs with the empty time the user presses. */
    readonly onSlotClick: ((slot: EventCalendarSlotType) => void) | undefined;
    /** Draws the inside of an event. */
    readonly renderEvent:
        ((event: EventCalendarEventDataType) => ReactNode) | undefined;
};

export const EventCalendarContext: Context<EventCalendarSharedType | null> =
    createContext<EventCalendarSharedType | null>(null);

/**
 * Gives what the EventCalendar around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `EventCalendar`.
 * @example
 * const { view } = useEventCalendar("EventCalendarTitle");
 */
export function useEventCalendar(part: string): EventCalendarSharedType {
    const calendar = useContext(EventCalendarContext);
    if (calendar === null) {
        throw new Error(`${part} must be inside an EventCalendar.`);
    }

    return calendar;
}

/** Makes the spaces of written words the same on a server and in a browser. */
function plain(text: string): string {
    return text.replace(/\s/g, " ");
}

/**
 * Writes a whole day, such as Monday, January 4, 2027.
 *
 * @example
 * fullDay("2027-01-04", "en"); // "Monday, January 4, 2027"
 */
export function fullDay(day: string, locale: string): string {
    return plain(formatDay(day, locale, { dateStyle: "full" }));
}

/**
 * Writes an hour of the day.
 *
 * @example
 * hourText(9, "en"); // "9 AM"
 */
export function hourText(hour: number, locale: string): string {
    return plain(
        new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            timeZone: "UTC",
        }).format(Date.UTC(2027, 0, 1, hour)),
    );
}

/**
 * Writes the time of a moment on the clock of a time zone.
 *
 * @example
 * timeText(Date.parse("2027-01-04T09:00:00Z"), "en", "UTC"); // "9:00 AM"
 */
export function timeText(
    moment: number,
    locale: string,
    timeZone: string,
): string {
    return plain(
        new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            minute: "2-digit",
            timeZone,
        }).format(moment),
    );
}

/**
 * Writes the days from one to another, such as Jan 4 – 10, 2027.
 *
 * @example
 * dayRange("2027-01-04", "2027-01-10", "en"); // "Jan 4 – 10, 2027"
 */
export function dayRange(first: string, last: string, locale: string): string {
    return plain(
        new Intl.DateTimeFormat(locale, {
            month: "short",
            day: "numeric",
            year: "numeric",
            // Some languages have another calendar of their own.
            calendar: "gregory",
            timeZone: "UTC",
        }).formatRange(new Date(first), new Date(last)),
    );
}
