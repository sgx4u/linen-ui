"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { addDays, addMonths, currentDay } from "@/components/ui/calendar";
import {
    DatePicker,
    DatePickerCalendar,
    DatePickerContent,
    DatePickerTrigger,
} from "@/components/ui/date-time-picker";

export function DatePickerShortcutsDemo(): JSX.Element {
    const today = currentDay();
    const [day, setDay] = useState("");

    const shortcuts = [
        { name: "In three days", day: addDays(today, 3) },
        { name: "In a week", day: addDays(today, 7) },
        { name: "In two weeks", day: addDays(today, 14) },
        { name: "In a month", day: addMonths(today, 1) },
    ];

    return (
        <div className="w-full max-w-64">
            <DatePicker
                label="Finish the home page by"
                value={day}
                onValueChange={setDay}
                min={today}
                placeholder="Pick a date"
            >
                <DatePickerTrigger />
                <DatePickerContent>
                    {(close) => (
                        <>
                            <DatePickerCalendar />
                            <div
                                role="group"
                                aria-label="Shortcuts"
                                className="mt-3 grid grid-cols-2 gap-2 border-t pt-3"
                            >
                                {shortcuts.map((shortcut) => (
                                    <Button
                                        key={shortcut.name}
                                        variant="ghost"
                                        size="sm"
                                        className="aria-pressed:bg-muted-light"
                                        aria-pressed={shortcut.day === day}
                                        onClick={() => {
                                            setDay(shortcut.day);
                                            close();
                                        }}
                                    >
                                        {shortcut.name}
                                    </Button>
                                ))}
                            </div>
                        </>
                    )}
                </DatePickerContent>
            </DatePicker>
        </div>
    );
}
