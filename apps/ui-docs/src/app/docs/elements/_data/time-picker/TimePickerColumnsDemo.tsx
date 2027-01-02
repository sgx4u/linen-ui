"use client";

import { type JSX, useState } from "react";

import { TimeColumns } from "@/components/ui/time-picker";

export function TimePickerColumnsDemo(): JSX.Element {
    const [time, setTime] = useState("18:00");
    const [hour = 0, minute = 0] = time.split(":").map(Number);
    const left = 1440 - hour * 60 - minute;
    const rows = [
        { name: "Saved value", text: time },
        {
            name: "Day passed",
            text: `${String(Math.round((1440 - left) / 14.4))}%`,
        },
        {
            name: "Until midnight",
            text: `${String(Math.floor(left / 60))} h ${String(left % 60)} min`,
        },
    ];

    return (
        <div className="mx-auto grid w-full max-w-lg items-center gap-6 mobile:grid-cols-2">
            <div className="flex justify-center">
                <TimeColumns
                    aria-label="Dark theme starts"
                    role="group"
                    value={time}
                    onValueChange={setTime}
                    hour12
                />
            </div>
            <div>
                <p className="text-sm font-semibold">Dark theme starts</p>
                <dl className="divide-y divide-border text-sm">
                    {rows.map((row) => (
                        <div
                            key={row.name}
                            className="flex justify-between gap-4 py-2"
                        >
                            <dt className="text-muted-foreground">
                                {row.name}
                            </dt>
                            <dd className="font-medium tabular-nums">
                                {row.text}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </div>
    );
}
