"use client";

import { type JSX, useState } from "react";

import {
    TimePicker,
    TimePickerContent,
    TimePickerInput,
    TimePickerStepper,
} from "@/components/ui/time-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const LENGTHS = ["15", "30", "45", "60"];

/** Gives the time some minutes later, as people read it. */
function endOf(start: string, minutes: number): string {
    const [hour = 0, minute = 0] = start.split(":").map(Number);
    const end = (hour * 60 + minute + minutes) % 1440;
    const endHour = Math.floor(end / 60);

    return `${String(endHour % 12 || 12).padStart(2, "0")}:${String(end % 60).padStart(2, "0")} ${endHour < 12 ? "AM" : "PM"}`;
}

export function TimePickerStepperDemo(): JSX.Element {
    const [start, setStart] = useState("09:30");
    const [length, setLength] = useState("30");

    return (
        <div className="mx-auto grid w-full max-w-sm gap-3">
            <TimePicker
                label="Theme review starts"
                name="review-time"
                value={start}
                onValueChange={setStart}
                hour12
            >
                <TimePickerInput />
                <TimePickerContent>
                    <TimePickerStepper />
                </TimePickerContent>
            </TimePicker>
            <ToggleGroup
                label="Length of the review"
                size="md"
                className="w-full"
                value={[length]}
                onValueChange={([next]) => {
                    if (next !== undefined) setLength(next);
                }}
            >
                {LENGTHS.map((minutes) => (
                    <ToggleGroupItem
                        key={minutes}
                        value={minutes}
                        className="flex-1 px-2"
                    >
                        {minutes} min
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <p
                aria-live="polite"
                className="text-center text-sm text-muted-foreground"
            >
                {start === "" ? (
                    "Choose when it starts."
                ) : (
                    <>
                        It ends at{" "}
                        <span className="font-medium text-foreground tabular-nums">
                            {endOf(start, Number(length))}
                        </span>
                    </>
                )}
            </p>
        </div>
    );
}
