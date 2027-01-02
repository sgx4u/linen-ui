import type { JSX } from "react";

import { Calendar, CalendarMonths } from "@/components/ui/calendar";

export function CalendarWeekNumbersDemo(): JSX.Element {
    return (
        <Calendar
            label="Day of the release"
            weekNumbers
            weekStart={1}
            defaultValue="2026-12-31"
        >
            <CalendarMonths />
        </Calendar>
    );
}
