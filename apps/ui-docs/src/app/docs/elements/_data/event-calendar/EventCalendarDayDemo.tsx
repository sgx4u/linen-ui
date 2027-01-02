import type { JSX } from "react";

import {
    EventCalendar,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";

const LAUNCH: EventCalendarEventDataType[] = [
    {
        id: "freeze",
        title: "Content freeze",
        start: "2027-01-18",
        end: "2027-01-18",
        allDay: true,
        color: "danger",
    },
    {
        id: "checks",
        title: "Installation checks",
        start: "2027-01-18T09:00:00Z",
        end: "2027-01-18T11:00:00Z",
        color: "success",
    },
    {
        id: "links",
        title: "Link check",
        start: "2027-01-18T09:30:00Z",
        end: "2027-01-18T10:30:00Z",
        color: "warn",
    },
    {
        id: "notes",
        title: "Release notes",
        start: "2027-01-18T10:00:00Z",
        end: "2027-01-18T12:00:00Z",
        color: "secondary",
    },
    {
        id: "release",
        title: "Version 2.0 goes out",
        start: "2027-01-18T13:00:00Z",
        end: "2027-01-18T14:00:00Z",
    },
    {
        id: "watch",
        title: "Watch the site",
        start: "2027-01-18T13:30:00Z",
        end: "2027-01-18T16:00:00Z",
        color: "muted",
    },
];

export function EventCalendarDayDemo(): JSX.Element {
    return (
        <EventCalendar
            label="Release day"
            events={LAUNCH}
            defaultView="day"
            defaultDate="2027-01-18"
            timeZone="UTC"
            hours={[8, 18]}
        />
    );
}
