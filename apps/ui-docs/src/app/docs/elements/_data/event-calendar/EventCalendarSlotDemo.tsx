"use client";

import { type FormEvent, type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    EventCalendar,
    type EventCalendarEventDataType,
    type EventCalendarSlotType,
} from "@/components/ui/event-calendar";
import { Input } from "@/components/ui/input";

const FIRST: EventCalendarEventDataType[] = [
    {
        id: "review",
        title: "Docs review",
        start: "2027-01-05T10:00:00Z",
        end: "2027-01-05T11:00:00Z",
    },
];

export function EventCalendarSlotDemo(): JSX.Element {
    const [events, setEvents] = useState(FIRST);
    const [slot, setSlot] = useState<EventCalendarSlotType | null>(null);
    const [title, setTitle] = useState("");

    const add = (event: FormEvent): void => {
        event.preventDefault();
        if (slot === null) return;

        // The last day of whole days is part of them.
        const end = slot.allDay ? slot.start : slot.end;
        setEvents([
            ...events,
            { ...slot, end, id: String(events.length), title },
        ]);
        setSlot(null);
    };

    return (
        <>
            <EventCalendar
                label="Team week"
                events={events}
                defaultView="week"
                defaultDate="2027-01-05"
                timeZone="UTC"
                hours={[8, 17]}
                onSlotClick={(next) => {
                    setTitle("");
                    setSlot(next);
                }}
            />
            <Dialog
                open={slot !== null}
                onOpenChange={(open) => {
                    if (!open) setSlot(null);
                }}
            >
                <DialogContent className="max-w-sm">
                    <form className="flex flex-col gap-3" onSubmit={add}>
                        <div>
                            <DialogTitle>New event</DialogTitle>
                            <DialogDescription>
                                {slot !== null &&
                                    new Intl.DateTimeFormat("en", {
                                        dateStyle: "full",
                                        timeStyle: slot.allDay
                                            ? undefined
                                            : "short",
                                        timeZone: "UTC",
                                    }).format(slot.start)}
                            </DialogDescription>
                        </div>
                        <Input
                            label="Title"
                            value={title}
                            onChange={(event) => {
                                setTitle(event.target.value);
                            }}
                            required
                        />
                        <Button type="submit" className="self-end">
                            Add event
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
