"use client";

import type { JSX } from "react";
import { MoonIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DirectionProvider } from "@/components/ui/direction-provider";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const PANELS = [
    {
        direction: "ltr",
        language: "en",
        search: "Search settings",
        dark: "Dark theme",
        radius: "Corner radius",
        cancel: "Cancel",
        save: "Save",
    },
    {
        direction: "rtl",
        language: "ar",
        search: "ابحث في الإعدادات",
        dark: "المظهر الداكن",
        radius: "استدارة الزوايا",
        cancel: "إلغاء",
        save: "حفظ",
    },
] as const;

export function DirectionProviderSideBySideDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            {PANELS.map((panel) => (
                <DirectionProvider key={panel.language} dir={panel.direction}>
                    <div
                        lang={panel.language}
                        className="grid gap-3 rounded-xl border p-6"
                    >
                        <InputGroup>
                            <InputGroupAddon>
                                <SearchIcon aria-hidden="true" />
                            </InputGroupAddon>
                            <InputGroupInput
                                aria-label={panel.search}
                                placeholder={panel.search}
                            />
                        </InputGroup>
                        <div className="flex items-center gap-1.5 text-sm">
                            <MoonIcon aria-hidden="true" className="size-4" />
                            <span className="flex-1">{panel.dark}</span>
                            <Switch aria-label={panel.dark} defaultChecked />
                        </div>
                        <Slider label={panel.radius} defaultValue={35} />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm">
                                {panel.cancel}
                            </Button>
                            <Button size="sm">{panel.save}</Button>
                        </div>
                    </div>
                </DirectionProvider>
            ))}
        </div>
    );
}
