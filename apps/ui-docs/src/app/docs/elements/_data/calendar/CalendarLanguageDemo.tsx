"use client";

import { type JSX, useState } from "react";

import { Calendar, CalendarMonths, currentDay } from "@/components/ui/calendar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** The languages, each with the first day of its week. */
const LANGUAGES = [
    { locale: "en", name: "English", weekStart: 7 },
    { locale: "de", name: "Deutsch", weekStart: 1 },
    { locale: "ja", name: "日本語", weekStart: 7 },
];

export function CalendarLanguageDemo(): JSX.Element {
    const [locale, setLocale] = useState("de");
    const { weekStart } = LANGUAGES.find((it) => it.locale === locale)!;

    return (
        <div className="flex flex-col items-center gap-6">
            <ToggleGroup
                label="Language"
                size="md"
                value={[locale]}
                onValueChange={([value]) => setLocale(value ?? locale)}
            >
                {LANGUAGES.map(({ locale: value, name }) => (
                    <ToggleGroupItem key={value} value={value} lang={value}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <Calendar
                label="Date"
                lang={locale}
                locale={locale}
                weekStart={weekStart}
                defaultValue={currentDay()}
            >
                <CalendarMonths />
            </Calendar>
        </div>
    );
}
