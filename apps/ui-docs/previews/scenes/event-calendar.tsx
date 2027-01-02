import type { JSX } from "react";

import {
    EventCalendar,
    type EventCalendarEventDataType,
} from "@/components/ui/event-calendar";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

function event(
    title: string,
    from: number,
    to: number,
    color?: EventCalendarEventDataType["color"],
): EventCalendarEventDataType {
    const day = (number: number): string =>
        `2027-01-${String(number).padStart(2, "0")}`;

    return {
        id: title,
        title,
        start: day(from),
        end: day(to),
        allDay: true,
        color,
    };
}

const EVENTS = [
    event("Planning", 4, 4),
    event("Writing week", 5, 8, "success"),
    event("Triage", 7, 7, "secondary"),
    event("Style review", 12, 12, "warn"),
    event("Content freeze", 14, 15, "danger"),
    event("Release 1.0", 18, 18),
    event("Announce it", 18, 18, "success"),
    event("Retro", 20, 20, "muted"),
    event("Translation", 21, 22, "secondary"),
    event("Docs sprint", 26, 28, "warn"),
];

function Month(): JSX.Element {
    return (
        <div className="p-4">
            <EventCalendar
                label="Releases"
                events={EVENTS}
                defaultDate="2027-01-13"
                now="2027-01-13T09:00:00Z"
                timeZone="UTC"
                maxEvents={2}
            />
        </div>
    );
}

export const live = { month: Month };

export default function EventCalendarScene(): JSX.Element {
    return (
        <Scene tone={3} toneEnd={1} pattern="lines">
            <Plane x={668} y={470} scale={1.7} rotate={-7}>
                <Panel className="overflow-hidden p-0">
                    <Live name="month" width={720} height={620} />
                </Panel>
            </Plane>
            <Cursor x={500} y={400} />
        </Scene>
    );
}
