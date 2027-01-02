"use client";

import { type JSX, useState } from "react";

import { Calendar, CalendarMonths, currentDay } from "@/components/ui/calendar";
import { DirectionProvider } from "@/components/ui/direction-provider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const CALENDARS = [
    { calendar: "persian", name: "Persian", locale: "fa", weekStart: 6 },
    { calendar: "hijri", name: "Hijri", locale: "ar-SA", weekStart: 7 },
    { calendar: "gregorian", name: "Gregorian", locale: "en", weekStart: 7 },
] as const;

export function CalendarSystemsDemo(): JSX.Element {
    const [name, setName] = useState<string>("Persian");
    const [day, setDay] = useState(currentDay);
    const chosen = CALENDARS.find((one) => one.name === name) ?? CALENDARS[0];
    const { calendar, locale, weekStart } = chosen;

    return (
        <div className="flex flex-col items-center gap-6">
            <ToggleGroup
                label="Calendar"
                size="sm"
                value={[name]}
                onValueChange={([value]) => setName(value ?? name)}
            >
                {CALENDARS.map((one) => (
                    <ToggleGroupItem key={one.name} value={one.name}>
                        {one.name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <DirectionProvider dir={calendar === "gregorian" ? "ltr" : "rtl"}>
                <Calendar
                    key={calendar}
                    label="Day"
                    lang={locale}
                    locale={locale}
                    calendar={calendar}
                    weekStart={weekStart}
                    value={day}
                    onValueChange={setDay}
                >
                    <CalendarMonths />
                </Calendar>
            </DirectionProvider>
            <p className="text-sm text-muted-foreground">
                The value is always{" "}
                <span className="font-mono text-foreground">{day}</span>
            </p>
        </div>
    );
}
