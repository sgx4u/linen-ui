"use client";

import { Fragment, type JSX, useState } from "react";

import {
    SelectionArea,
    SelectionAreaItem,
} from "@/components/ui/selection-area";

const DAYS = [
    { short: "Mon", name: "Monday" },
    { short: "Tue", name: "Tuesday" },
    { short: "Wed", name: "Wednesday" },
    { short: "Thu", name: "Thursday" },
    { short: "Fri", name: "Friday" },
];

const TIMES = ["9:00", "11:00", "13:00", "15:00", "17:00"];

export function SelectionAreaSlotsDemo(): JSX.Element {
    const [picked, setPicked] = useState<readonly string[]>([
        "Tuesday 11:00",
        "Wednesday 11:00",
        "Tuesday 13:00",
        "Wednesday 13:00",
    ]);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <p className="text-sm font-medium" role="status">
                Good times for a review: {picked.length}
            </p>
            <SelectionArea
                label="Times for a review"
                className="grid grid-cols-[auto_repeat(5,minmax(0,1fr))] items-center gap-1.5 p-6 text-center text-xs"
                picked={picked}
                onPickedChange={setPicked}
            >
                <span aria-hidden="true" />
                {DAYS.map(({ short }) => (
                    <span key={short} className="pb-1" aria-hidden="true">
                        {short}
                    </span>
                ))}
                {TIMES.map((time) => (
                    <Fragment key={time}>
                        <span
                            className="pe-1 text-end tabular-nums"
                            aria-hidden="true"
                        >
                            {time}
                        </span>
                        {DAYS.map(({ name }) => (
                            <SelectionAreaItem
                                key={name}
                                id={`${name} ${time}`}
                                aria-label={`${name} ${time}`}
                                className="h-9 cursor-pointer p-0 hover:bg-muted-accent aria-selected:bg-primary"
                            />
                        ))}
                    </Fragment>
                ))}
            </SelectionArea>
        </div>
    );
}
