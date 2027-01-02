"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    DatePickerCalendar,
    DatePickerClose,
    DatePickerContent,
    DatePickerTime,
    DatePickerTrigger,
    DateTimePicker,
} from "@/components/ui/date-time-picker";
import { Image } from "@/components/ui/image";
import { Label } from "@/components/ui/label";
import { URLS } from "@/constants/url.constant";

const SHORTCUTS = [
    { name: "New Year", moment: "2027-01-01T00:00" },
    { name: "Monday morning", moment: "2027-01-04T09:00" },
];

export function DateTimePickerDefaultDemo(): JSX.Element {
    const [moment, setMoment] = useState("2027-01-01T00:00");

    return (
        <div className="relative flex min-h-72 w-full max-w-xl flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl p-6">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/108.webp`}
                alt=""
                className="absolute inset-0 size-full object-cover"
                loading="eager"
            />
            <Label htmlFor="publish-on" className="relative text-light">
                Publish the website on
            </Label>
            <DateTimePicker
                id="publish-on"
                name="publish-on"
                value={moment}
                onValueChange={setMoment}
                placeholder="Pick a date and time"
            >
                <DatePickerTrigger
                    size="lg"
                    className="relative w-full max-w-72 bg-background font-medium"
                />
                <DatePickerContent>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <DatePickerCalendar />
                        <DatePickerTime />
                    </div>
                    <DatePickerClose />
                </DatePickerContent>
            </DateTimePicker>
            <div className="relative mt-1.5 flex flex-wrap justify-center gap-2">
                {SHORTCUTS.map((shortcut) => (
                    <Button
                        key={shortcut.name}
                        size="xs"
                        aria-pressed={shortcut.moment === moment}
                        className="rounded-full bg-overlay text-light backdrop-blur-sm hover:bg-dark aria-pressed:bg-light aria-pressed:text-dark aria-pressed:hover:bg-light"
                        onClick={() => setMoment(shortcut.moment)}
                    >
                        {shortcut.name}
                    </Button>
                ))}
            </div>
        </div>
    );
}
