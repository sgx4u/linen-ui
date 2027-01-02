"use client";

import { MonitorIcon, SmartphoneIcon, TabletIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const SCREENS = [
    {
        name: "Phone",
        icon: SmartphoneIcon,
        width: "w-2/5",
        columns: "grid-cols-1",
        pictures: 1,
    },
    {
        name: "Tablet",
        icon: TabletIcon,
        width: "w-3/4",
        columns: "grid-cols-2",
        pictures: 2,
    },
    {
        name: "Desktop",
        icon: MonitorIcon,
        width: "w-full",
        columns: "grid-cols-3",
        pictures: 3,
    },
] as const;

const PICTURES = [
    { file: 147, alt: "Dry red petals" },
    { file: 88, alt: "Pastel shapes" },
    { file: 59, alt: "Wet green grass" },
];

export function ToggleGroupDefaultDemo(): JSX.Element {
    const [name, setName] = useState("Desktop");
    const screen = SCREENS.find((item) => item.name === name) ?? SCREENS[2];

    return (
        <div className="mx-auto grid w-full max-w-md justify-items-center gap-3">
            <ToggleGroup
                label="Size of the preview"
                size="md"
                value={[name]}
                onValueChange={([next]) => {
                    // One size is always chosen.
                    if (next !== undefined) setName(next);
                }}
                className="flex-nowrap"
            >
                {SCREENS.map(({ name: value, icon: ScreenIcon }) => (
                    <ToggleGroupItem
                        key={value}
                        value={value}
                        className="px-2 mobile:px-3"
                    >
                        <ScreenIcon
                            aria-hidden="true"
                            className="size-4 max-[23rem]:hidden"
                        />
                        {value}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <div className="flex w-full justify-center rounded-xl bg-muted-accent p-3">
                <div
                    className={cn(
                        "grid gap-2 rounded-md bg-background p-2 shadow-sm transition-[width] duration-300 motion-reduce:transition-none",
                        screen.width,
                    )}
                >
                    <p className="text-sm font-medium">Gallery</p>
                    <div className={cn("grid gap-2", screen.columns)}>
                        {PICTURES.slice(0, screen.pictures).map(
                            ({ file, alt }) => (
                                <img
                                    key={file}
                                    src={`${URLS.IMAGE_URLS.NATURE}/${String(file)}.webp`}
                                    alt={alt}
                                    className="h-24 w-full rounded-md object-cover"
                                />
                            ),
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {screen.pictures} per row
                    </p>
                </div>
            </div>
        </div>
    );
}
