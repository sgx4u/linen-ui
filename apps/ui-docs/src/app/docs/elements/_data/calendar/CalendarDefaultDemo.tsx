"use client";

import type { JSX } from "react";
import {
    Calendar,
    CalendarGrid,
    CalendarHeader,
    CalendarMonth,
    CalendarMonthSelect,
    CalendarNext,
    CalendarPrevious,
    CalendarYearSelect,
    currentDay,
} from "@/components/ui/calendar";

export function CalendarDefaultDemo(): JSX.Element {
    return (
        <Calendar label="Date" defaultValue={currentDay()}>
            <CalendarMonth>
                <CalendarHeader>
                    <CalendarPrevious />
                    <div className="flex gap-1">
                        <CalendarMonthSelect />
                        <CalendarYearSelect />
                    </div>
                    <CalendarNext />
                </CalendarHeader>
                <CalendarGrid />
            </CalendarMonth>
        </Calendar>
    );
}
