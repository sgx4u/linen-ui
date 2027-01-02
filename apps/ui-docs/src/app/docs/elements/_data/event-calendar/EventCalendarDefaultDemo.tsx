import type { JSX } from "react";

import {
    EventCalendar,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";

const RELEASES: EventCalendarEventDataType[] = [
    {
        id: "plan",
        title: "Release planning",
        start: "2027-01-04T09:00:00Z",
        end: "2027-01-04T10:00:00Z",
        href: "/docs/roadmap",
    },
    {
        id: "writing",
        title: "Writing week",
        start: "2027-01-05",
        end: "2027-01-08",
        allDay: true,
        color: "success",
        href: "/docs/contributing",
    },
    {
        id: "triage",
        title: "Page triage",
        start: "2027-01-07T11:00:00Z",
        end: "2027-01-07T11:30:00Z",
        color: "secondary",
        href: "/docs",
    },
    {
        id: "styling",
        title: "Styling guide review",
        start: "2027-01-12T14:00:00Z",
        end: "2027-01-12T15:00:00Z",
        color: "warn",
        href: "/docs/styling",
    },
    {
        id: "freeze",
        title: "Content freeze",
        start: "2027-01-14",
        end: "2027-01-15",
        allDay: true,
        color: "danger",
        href: "/docs/releases",
    },
    {
        id: "release",
        title: "Version 2.0 goes out",
        start: "2027-01-18T10:00:00Z",
        end: "2027-01-18T11:00:00Z",
        href: "/docs/releases",
    },
    {
        id: "announce",
        title: "Announce the release",
        start: "2027-01-18T13:00:00Z",
        end: "2027-01-18T13:30:00Z",
        color: "success",
        href: "/docs/releases",
    },
    {
        id: "watch",
        title: "Watch the site",
        start: "2027-01-18T15:00:00Z",
        end: "2027-01-18T17:00:00Z",
        color: "muted",
        href: "/docs",
    },
    {
        id: "retro",
        title: "Release retro",
        start: "2027-01-20T15:00:00Z",
        end: "2027-01-20T16:00:00Z",
        color: "muted",
        href: "/docs/releases",
    },
    {
        id: "translate",
        title: "Translation sprint",
        start: "2027-01-21",
        end: "2027-01-27",
        allDay: true,
        color: "secondary",
        href: "/docs/components",
    },
    {
        id: "install",
        title: "Installation checks",
        start: "2027-01-26T09:30:00Z",
        end: "2027-01-26T11:00:00Z",
        color: "success",
        href: "/docs/installation",
    },
    {
        id: "patch",
        title: "Version 2.0.1",
        start: "2027-01-29",
        end: "2027-01-29",
        allDay: true,
        href: "/docs/releases",
    },
];

export function EventCalendarDefaultDemo(): JSX.Element {
    return (
        <EventCalendar
            label="Releases of your app"
            events={RELEASES}
            defaultDate="2027-01-18"
            timeZone="UTC"
            maxEvents={2}
        />
    );
}
