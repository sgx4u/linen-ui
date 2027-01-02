"use client";

import { type JSX, useState } from "react";

import { RelativeTime } from "@/components/ui/relative-time";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const DAY = 24 * 60 * 60_000;

const LANGUAGES = [
    { value: "en", label: "English" },
    { value: "fr", label: "Français" },
    { value: "de", label: "Deutsch" },
    { value: "ja", label: "日本語" },
];

export function RelativeTimeLanguageDemo(): JSX.Element {
    const [now] = useState(() => Date.now());
    const [locale, setLocale] = useState("en");

    return (
        <div className="flex flex-col items-center gap-6">
            <ToggleGroup
                label="Language"
                size="sm"
                value={[locale]}
                onValueChange={([next]) => {
                    if (next) setLocale(next);
                }}
            >
                {LANGUAGES.map(({ value, label }) => (
                    <ToggleGroupItem key={value} value={value} lang={value}>
                        {label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <p lang={locale} className="flex gap-4 text-sm">
                <RelativeTime date={now - DAY} locale={locale} />
                <RelativeTime date={now + 5 * DAY} locale={locale} />
            </p>
        </div>
    );
}
