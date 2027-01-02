"use client";

import type { JSX } from "react";
import { isWeekend } from "@sgx4u/date-time";

import {
    addMonths,
    Calendar,
    CalendarMonths,
    currentDay,
} from "@/components/ui/calendar";

function isFreeDay(day: string): boolean {
    return isWeekend({ date: new Date(day), timeZone: "UTC" }) === true;
}

/** Gives the first working day from the 10th of the next month. */
function firstReleaseDay(): string {
    const month = addMonths(currentDay(), 1).slice(0, 7);
    const days = ["10", "11", "12"].map((day) => `${month}-${day}`);

    return days.find((day) => !isFreeDay(day))!;
}

export function CalendarDisabledDemo(): JSX.Element {
    return (
        // A release is on a working day, from today on.
        <Calendar
            label="Release day"
            min={currentDay()}
            isDayDisabled={isFreeDay}
            defaultValue={firstReleaseDay()}
        >
            <CalendarMonths />
        </Calendar>
    );
}
