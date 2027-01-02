"use client";

import { type JSX, useState } from "react";

import {
    EventCalendar,
    EventCalendarHeader,
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarTitle,
    EventCalendarView,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type TeamType = { team: string };

const TEAMS = ["Writers", "Designers", "Builders"];

const WORK: EventCalendarEventDataType<TeamType>[] = (
    [
        ["Draft the guide", "04", "06", "Writers"],
        ["Theme tokens", "05", "07", "Designers"],
        ["Search page", "07", "08", "Builders"],
        ["Screenshots", "12", "13", "Designers"],
        ["Proofreading", "13", "15", "Writers"],
        ["Release build", "18", "18", "Builders"],
        ["Cover art", "20", "22", "Designers"],
        ["Release notes", "25", "26", "Writers"],
        ["Redirects", "27", "29", "Builders"],
    ] as const
).map(([title, from, to, team]) => ({
    id: title,
    title,
    start: `2027-01-${from}`,
    end: `2027-01-${to}`,
    allDay: true,
    color:
        team === "Writers"
            ? "success"
            : team === "Designers"
              ? "warn"
              : "primary",
    details: { team },
}));

export function EventCalendarFilterDemo(): JSX.Element {
    const [teams, setTeams] = useState<readonly string[]>(TEAMS);

    return (
        <EventCalendar
            label="Team plans"
            events={WORK.filter((event) =>
                teams.includes(event.details?.team ?? ""),
            )}
            defaultDate="2027-01-01"
            timeZone="UTC"
            renderEvent={(event) => (
                <span className="truncate">
                    {event.details?.team}: {event.title}
                </span>
            )}
        >
            <EventCalendarHeader>
                <div className="flex items-center gap-2">
                    <EventCalendarPrevious />
                    <EventCalendarTitle />
                    <EventCalendarNext />
                </div>
                <ToggleGroup
                    label="Teams shown"
                    multiple
                    size="sm"
                    value={teams}
                    onValueChange={setTeams}
                >
                    {TEAMS.map((team) => (
                        <ToggleGroupItem key={team} value={team} size="sm">
                            {team}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </EventCalendarHeader>
            <EventCalendarView />
        </EventCalendar>
    );
}
