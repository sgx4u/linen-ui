/**
 * The view an EventCalendar has chosen.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import { eventCalendarPartClassName } from "../core/event-calendar-definition.js";
import { eventsOfDay, weeksOfMonth } from "../core/event-layout.js";
import { Empty, EmptyTitle } from "../../empty/react/empty.js";
import { fullDay, useEventCalendar } from "./event-calendar-context.js";
import { EventCalendarEvent } from "./event-calendar-event.js";
import { EventCalendarMonth } from "./event-calendar-month.js";
import { EventCalendarTime } from "./event-calendar-time.js";

/** The Props of an `EventCalendarView`: those of a `div`. */
export type EventCalendarViewPropsType = ComponentPropsWithRef<"div">;

/** Draws the days of the month that have events, each with its own. */
function AgendaView(): ReactElement {
    const { items, date, today, locale, weekStart, labels } =
        useEventCalendar("EventCalendarView");
    const days = weeksOfMonth(date, weekStart)
        .flat()
        .filter((day) => day.startsWith(date.slice(0, 7)))
        .map((day) => ({ day, events: eventsOfDay(items, day) }))
        .filter(({ events }) => events.length > 0);
    if (days.length === 0) {
        return (
            <Empty>
                <EmptyTitle>{labels.empty}</EmptyTitle>
            </Empty>
        );
    }

    return (
        <ol
            data-slot="event-calendar-agenda"
            className={eventCalendarPartClassName("agenda")}
        >
            {days.map(({ day, events }) => (
                <li
                    key={day}
                    data-slot="event-calendar-agenda-day"
                    className={eventCalendarPartClassName("agendaDay")}
                >
                    <h3
                        data-slot="event-calendar-agenda-date"
                        data-today={day === today || undefined}
                        className={eventCalendarPartClassName("agendaDate")}
                    >
                        {fullDay(day, locale)}
                    </h3>
                    <ul
                        data-slot="event-calendar-agenda-list"
                        className={eventCalendarPartClassName("agendaList")}
                    >
                        {events.map(({ event }) => (
                            <li
                                key={event.id}
                                data-slot="event-calendar-agenda-item"
                            >
                                <EventCalendarEvent event={event} />
                            </li>
                        ))}
                    </ul>
                </li>
            ))}
        </ol>
    );
}

/**
 * Renders the chosen view: the month, the week, the day or the agenda.
 *
 * The days of a month are one stop of the Tab key, and the arrows, Home, End,
 * Page Up and Page Down go through them. The hours of a week or a day are one
 * stop too, when they can be pressed.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarView />
 * @see {@link EventCalendarViews}
 */
export function EventCalendarView({
    className,
    ...props
}: EventCalendarViewPropsType): ReactElement {
    const { view } = useEventCalendar("EventCalendarView");

    return (
        <div
            data-slot="event-calendar-view"
            data-view={view}
            {...props}
            className={cn("flex min-w-0 flex-col gap-3", className)}
        >
            {view === "month" && <EventCalendarMonth />}
            {(view === "week" || view === "day") && <EventCalendarTime />}
            {view === "agenda" && <AgendaView />}
        </div>
    );
}
