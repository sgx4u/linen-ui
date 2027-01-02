"use client";

import { MoonIcon, SunIcon, SunriseIcon, SunsetIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    TimePicker,
    TimePickerColumns,
    TimePickerContent,
    TimePickerInput,
} from "@/components/ui/time-picker";
import { URLS } from "@/constants/url.constant";

const PARTS = [
    {
        name: "Morning",
        time: "06:00",
        icon: SunriseIcon,
        picture: 81,
        alt: "A deer by a mountain lake at sunrise",
    },
    {
        name: "Afternoon",
        time: "12:00",
        icon: SunIcon,
        picture: 9,
        alt: "Meadow flowers",
    },
    {
        name: "Evening",
        time: "17:00",
        icon: SunsetIcon,
        picture: 47,
        alt: "A palm tree by the sea at sunset",
    },
    {
        name: "Night",
        time: "21:00",
        icon: MoonIcon,
        picture: 64,
        alt: "A distant galaxy in a dark sky",
    },
] as const;

export function TimePickerDefaultDemo(): JSX.Element {
    const [time, setTime] = useState("06:30");
    // Before six in the morning it is still night. Without a time there is no part.
    const part =
        time === ""
            ? undefined
            : (PARTS.findLast((item) => item.time <= time) ?? PARTS[3]);

    return (
        <div className="mx-auto grid w-full max-w-md gap-3">
            <div className="relative h-40 overflow-hidden rounded-xl bg-muted-accent">
                {part && (
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${String(part.picture)}.webp`}
                        alt={part.alt}
                        className="size-full object-cover"
                    />
                )}
                <p
                    aria-live="polite"
                    className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-light px-3 py-1.5 text-sm font-medium text-dark"
                >
                    {part && (
                        <part.icon aria-hidden="true" className="size-4" />
                    )}
                    {part ? `${part.name} release` : "No release time"}
                </p>
            </div>

            <TimePicker
                label="Release time"
                name="release-time"
                value={time}
                onValueChange={setTime}
                hour12
            >
                <TimePickerInput />
                <TimePickerContent>
                    {(close) => (
                        <div className="grid gap-2">
                            <TimePickerColumns />
                            <Button size="sm" onClick={close}>
                                Done
                            </Button>
                        </div>
                    )}
                </TimePickerContent>
            </TimePicker>

            <div className="grid grid-cols-2 gap-2 mobile:grid-cols-4">
                {PARTS.map((item) => (
                    <Button
                        key={item.name}
                        variant="outline"
                        size="sm"
                        className="aria-pressed:bg-muted-light"
                        aria-pressed={item === part}
                        onClick={() => {
                            setTime(item.time);
                        }}
                    >
                        <item.icon aria-hidden="true" />
                        {item.name}
                    </Button>
                ))}
            </div>
        </div>
    );
}
