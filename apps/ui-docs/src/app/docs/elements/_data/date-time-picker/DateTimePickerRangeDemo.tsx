"use client";

import { type JSX, useState } from "react";
import { ClockIcon } from "lucide-react";

import { DateTimePickerModule } from "@/components/ui/date-time-picker-module";
import { Text } from "@/components/ui/text";

/** Gives the time between two moments, such as `1 day 2 hours`. */
function timeBetween(from: string, to: string): string {
    const minutes = (Date.parse(`${to}Z`) - Date.parse(`${from}Z`)) / 60_000;
    const parts = [
        { count: Math.floor(minutes / 1440), unit: "day" },
        { count: Math.floor(minutes / 60) % 24, unit: "hour" },
        { count: minutes % 60, unit: "minute" },
    ].filter((part) => part.count > 0);
    if (parts.length === 0) return "No time";

    return parts
        .map(({ count, unit }) => `${count} ${unit}${count === 1 ? "" : "s"}`)
        .join(" ");
}

export function DateTimePickerRangeDemo(): JSX.Element {
    const [from, setFrom] = useState("2027-01-15T22:00");
    const [to, setTo] = useState("2027-01-16T01:30");

    return (
        <div className="grid w-full max-w-lg grid-cols-1 gap-4 tablet:grid-cols-2">
            <div>
                <DateTimePickerModule
                    label="Update starts"
                    name="update-from"
                    value={from}
                    onValueChange={setFrom}
                    max={to}
                    hour12
                />
            </div>
            <div>
                <DateTimePickerModule
                    label="Update ends"
                    name="update-to"
                    value={to}
                    onValueChange={setTo}
                    min={from}
                    hour12
                />
            </div>
            <Text
                variant="small"
                role="status"
                className="flex items-center gap-1.5 tablet:col-span-2"
            >
                <ClockIcon aria-hidden="true" className="size-4" />
                The website is offline for {timeBetween(from, to)}
            </Text>
        </div>
    );
}
