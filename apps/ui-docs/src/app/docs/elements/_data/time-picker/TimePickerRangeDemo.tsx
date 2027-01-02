"use client";

import { type JSX, useState } from "react";

import { TimePickerModule } from "@/components/ui/time-picker-module";

/** Counts the minutes from midnight to a time such as `09:30`. */
function minutesOf(time: string): number {
    const [hour = 0, minute = 0] = time.split(":").map(Number);

    return hour * 60 + minute;
}

export function TimePickerRangeDemo(): JSX.Element {
    const [from, setFrom] = useState("09:00");
    const [to, setTo] = useState("17:30");
    const start = minutesOf(from);
    const length = from === "" ? 0 : Math.max(0, minutesOf(to) - start);

    return (
        <div className="mx-auto grid w-full max-w-md gap-4">
            <div className="grid gap-4 mobile:grid-cols-2">
                <div>
                    <TimePickerModule
                        label="Reviews open"
                        name="reviews-from"
                        value={from}
                        onValueChange={setFrom}
                        max={to || undefined}
                        hour12
                    />
                </div>
                <div>
                    <TimePickerModule
                        label="Reviews close"
                        name="reviews-to"
                        value={to}
                        onValueChange={setTo}
                        min={from || undefined}
                        hour12
                    />
                </div>
            </div>
            <div className="grid gap-1.5">
                <div className="relative h-2 overflow-hidden rounded-full bg-muted-light">
                    <span
                        className="absolute inset-y-0 rounded-full bg-primary"
                        style={{
                            left: `${String((start / 1440) * 100)}%`,
                            width: `${String((length / 1440) * 100)}%`,
                        }}
                    />
                </div>
                <div
                    aria-hidden="true"
                    className="flex justify-between text-xs text-muted-foreground"
                >
                    <span>12 AM</span>
                    <span>6 AM</span>
                    <span>12 PM</span>
                    <span>6 PM</span>
                    <span>12 AM</span>
                </div>
            </div>
            <p aria-live="polite" className="text-center text-sm">
                {from === "" || to === ""
                    ? "Choose both times."
                    : `Open for ${String(Math.floor(length / 60))} h ${String(length % 60)} min each day`}
            </p>
        </div>
    );
}
