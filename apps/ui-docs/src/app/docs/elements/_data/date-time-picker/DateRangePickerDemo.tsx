"use client";

import { type JSX, useState } from "react";

import { Badge } from "@/components/ui/badge";
import type { DayRangeType } from "@/components/ui/calendar";
import {
    DatePickerCalendar,
    DatePickerContent,
    DatePickerTrigger,
    DateRangePicker,
} from "@/components/ui/date-time-picker";

/** Gives how many days a range has, with the first and the last. */
function countDays([from, to]: DayRangeType): number {
    return (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
}

export function DateRangePickerDemo(): JSX.Element {
    const [days, setDays] = useState<DayRangeType | null>([
        "2027-01-25",
        "2027-02-05",
    ]);
    const count = days === null ? 0 : countDays(days);

    return (
        <div className="w-full max-w-80">
            <DateRangePicker
                label="Test the new theme"
                value={days}
                onValueChange={setDays}
                months={2}
            >
                <DatePickerTrigger
                    icon={
                        <Badge variant="secondary-light" size="sm">
                            {count} {count === 1 ? "day" : "days"}
                        </Badge>
                    }
                />
                <DatePickerContent>
                    <DatePickerCalendar />
                </DatePickerContent>
            </DateRangePicker>
        </div>
    );
}
