/**
 * The module of the EventCalendar: its events, from a list for each of their
 * parts. An EventCalendar Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import type { EventCalendarEventDataType } from "../../../elements/event-calendar/core/event-layout.js";
import {
    EventCalendar,
    type EventCalendarPropsType,
} from "../../../elements/event-calendar/react/event-calendar.js";

/** The Props of an `EventCalendarModule`: those of an `EventCalendar`, with its events as lists. */
export type EventCalendarModulePropsType = Omit<
    EventCalendarPropsType,
    "events" | "children"
> & {
    /** The name of each event. */
    readonly titles: readonly string[];
    /**
     * When each event starts: a day such as `2027-01-04`, which takes the whole
     * day, or a date and time such as `2027-01-04T09:30`.
     */
    readonly starts: readonly string[];
    /**
     * When each event ends. Left out, it takes its one day, or an hour after a
     * time.
     */
    readonly ends?: readonly string[] | undefined;
    /** The tone of the theme each event is drawn in. */
    readonly colors?:
        readonly NonNullable<EventCalendarEventDataType["color"]>[] | undefined;
    /** The page each event leads to. An empty one leads nowhere. */
    readonly hrefs?: readonly string[] | undefined;
};

/**
 * Renders an EventCalendar from lists that go together by place: the first
 * title, the first start and the first end are one event.
 *
 * @example
 * <EventCalendarModule
 *     titles={["Release", "Review"]}
 *     starts={["2027-01-04", "2027-01-05T09:00:00Z"]}
 *     timeZone="UTC"
 * />
 * @see {@link EventCalendar} Takes the events as objects.
 */
export function EventCalendarModule({
    titles,
    starts,
    ends = [],
    colors = [],
    hrefs = [],
    ...props
}: EventCalendarModulePropsType): ReactElement {
    return (
        <EventCalendar
            {...props}
            events={titles.map((title, place) => {
                const start = starts[place] ?? "";

                return {
                    id: String(place),
                    title,
                    start,
                    // An empty text keeps the place of an event with none.
                    end: ends[place] || undefined,
                    allDay: !start.includes("T"),
                    color: colors[place],
                    href: hrefs[place] || undefined,
                };
            })}
        />
    );
}
