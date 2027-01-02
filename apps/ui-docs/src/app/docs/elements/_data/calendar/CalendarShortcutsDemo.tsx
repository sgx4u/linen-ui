"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    addDays,
    addMonths,
    Calendar,
    CalendarMonths,
    currentDay,
} from "@/components/ui/calendar";

export function CalendarShortcutsDemo(): JSX.Element {
    const today = currentDay();
    const [day, setDay] = useState(today);

    const shortcuts = [
        { label: "Today", day: today },
        { label: "Tomorrow", day: addDays(today, 1) },
        { label: "In a week", day: addDays(today, 7) },
        { label: "In a month", day: addMonths(today, 1) },
    ];

    return (
        <div className="flex flex-col items-center gap-6 tablet:flex-row tablet:items-start">
            <div
                role="group"
                aria-label="Shortcuts"
                className="grid grid-cols-2 gap-1 tablet:w-32 tablet:grid-cols-1"
            >
                {shortcuts.map((shortcut) => (
                    <Button
                        key={shortcut.label}
                        size="sm"
                        variant="ghost"
                        aria-pressed={shortcut.day === day}
                        className="aria-pressed:bg-muted-light tablet:justify-start"
                        onClick={() => setDay(shortcut.day)}
                    >
                        {shortcut.label}
                    </Button>
                ))}
            </div>
            <Calendar label="Publish on" value={day} onValueChange={setDay}>
                <CalendarMonths />
            </Calendar>
        </div>
    );
}
