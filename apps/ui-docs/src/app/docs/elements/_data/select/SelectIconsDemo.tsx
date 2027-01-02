"use client";

import { type JSX, useState } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const THEMES = [
    { value: "light", name: "Light", icon: SunIcon },
    { value: "dark", name: "Dark", icon: MoonIcon },
    { value: "system", name: "System", icon: MonitorIcon },
];

export function SelectIconsDemo(): JSX.Element {
    const [value, setValue] = useState("system");
    const ThemeIcon =
        THEMES.find((theme) => theme.value === value)?.icon ?? MonitorIcon;

    return (
        <Select value={value} onValueChange={setValue}>
            <SelectTrigger aria-label="Theme" className="w-44">
                <ThemeIcon className="size-4 shrink-0" aria-hidden="true" />
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {THEMES.map(({ value: theme, name, icon: Icon }) => (
                    <SelectItem key={theme} value={theme}>
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        {name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
