import type { JSX } from "react";

import {
    EventCalendar,
    EventCalendarHeader,
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarTitle,
    EventCalendarView,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";

const PAGES: EventCalendarEventDataType[] = [
    {
        id: "install",
        title: "Update the installation page",
        start: "2027-01-06T09:00:00Z",
        end: "2027-01-06T11:00:00Z",
        href: "/docs/installation",
    },
    {
        id: "styling",
        title: "Review the styling guide",
        start: "2027-01-12T14:00:00Z",
        end: "2027-01-12T15:00:00Z",
        color: "warn",
        href: "/docs/styling",
    },
    {
        id: "components",
        title: "Component pages week",
        start: "2027-01-19",
        end: "2027-01-21",
        allDay: true,
        color: "success",
        href: "/docs/components",
    },
    {
        id: "releases",
        title: "Write the release notes",
        start: "2027-01-28T10:00:00Z",
        end: "2027-01-28T12:00:00Z",
        color: "secondary",
        href: "/docs/releases",
    },
];

export function EventCalendarAgendaDemo(): JSX.Element {
    return (
        <EventCalendar
            label="Docs writing"
            events={PAGES}
            defaultView="agenda"
            defaultDate="2027-01-01"
            timeZone="UTC"
            className="max-w-xl"
        >
            <EventCalendarHeader>
                <EventCalendarPrevious />
                <EventCalendarTitle />
                <EventCalendarNext />
            </EventCalendarHeader>
            <EventCalendarView />
        </EventCalendar>
    );
}
