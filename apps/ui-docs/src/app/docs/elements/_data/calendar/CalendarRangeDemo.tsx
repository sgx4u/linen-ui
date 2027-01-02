"use client";

import { type JSX, useState } from "react";

import {
    CalendarMonths,
    currentDay,
    type DayRangeType,
    formatDay,
    RangeCalendar,
} from "@/components/ui/calendar";

/** Counts the days of a range, with both ends. */
function countDays([from, to]: DayRangeType): number {
    return (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
}

/** Writes a day as `Dec 9`. */
function shortDay(day: string): string {
    return formatDay(day, "en", { month: "short", day: "numeric" });
}

export function CalendarRangeDemo(): JSX.Element {
    const [range, setRange] = useState<DayRangeType | null>(() => {
        const month = currentDay().slice(0, 7);

        return [`${month}-09`, `${month}-18`];
    });

    return (
        <div className="flex flex-col items-center gap-3">
            <RangeCalendar
                label="Review days"
                value={range}
                onValueChange={setRange}
            >
                <CalendarMonths />
            </RangeCalendar>
            {range && (
                <p role="status" className="text-sm text-muted-foreground">
                    Review from{" "}
                    <span className="font-medium text-foreground">
                        {shortDay(range[0])}
                    </span>{" "}
                    to{" "}
                    <span className="font-medium text-foreground">
                        {shortDay(range[1])}
                    </span>
                    , {countDays(range)}{" "}
                    {countDays(range) === 1 ? "day" : "days"}
                </p>
            )}
        </div>
    );
}
