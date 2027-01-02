"use client";

import { type JSX, useState } from "react";

import {
    EventCalendar,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";
import { Text } from "@/components/ui/text";

const WEEK: EventCalendarEventDataType[] = [
    {
        id: "writing",
        title: "Writing week",
        start: "2027-01-05",
        end: "2027-01-08",
        allDay: true,
        color: "success",
    },
    {
        id: "standup-1",
        title: "Docs stand-up",
        start: "2027-01-04T09:00:00Z",
        end: "2027-01-04T09:30:00Z",
    },
    {
        id: "plan",
        title: "Release planning",
        start: "2027-01-04T10:00:00Z",
        end: "2027-01-04T11:30:00Z",
        color: "secondary",
    },
    {
        id: "draft",
        title: "Draft the styling page",
        start: "2027-01-05T13:00:00Z",
        end: "2027-01-05T15:00:00Z",
        color: "warn",
    },
    {
        id: "review",
        title: "Code review",
        start: "2027-01-06T11:00:00Z",
        end: "2027-01-06T12:00:00Z",
        color: "danger",
    },
    {
        id: "demo",
        title: "Page builder demo",
        start: "2027-01-07T14:00:00Z",
        end: "2027-01-07T15:30:00Z",
    },
    {
        id: "publish",
        title: "Publish the drafts",
        start: "2027-01-08T12:00:00Z",
        end: "2027-01-08T13:00:00Z",
        color: "success",
    },
];

export function EventCalendarWeekDemo(): JSX.Element {
    const [chosen, setChosen] = useState("Press an event to choose it.");

    return (
        <div className="flex w-full flex-col gap-3">
            <EventCalendar
                label="Writing week"
                events={WEEK}
                defaultView="week"
                defaultDate="2027-01-05"
                timeZone="UTC"
                hours={[8, 18]}
                onEventClick={(event) => {
                    setChosen(`Chosen: ${event.title}`);
                }}
            />
            <Text role="status" className="text-sm text-muted-foreground">
                {chosen}
            </Text>
        </div>
    );
}
