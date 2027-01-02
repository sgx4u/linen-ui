"use client";

import { PinIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Toggle } from "@/components/ui/toggle";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const PAGES = [
    { name: "Installation", text: "Set up a new project", picture: 48 },
    { name: "Styling", text: "Colors, fonts and corners", picture: 72 },
    { name: "Commands", text: "Add, update and remove", picture: 112 },
    { name: "Releases", text: "What changed and when", picture: 100 },
];

export function TogglePinDemo(): JSX.Element {
    const [pinned, setPinned] = useState<readonly string[]>(["Styling"]);
    // The pinned pages come first, each group in its own order.
    const pages = [
        ...PAGES.filter(({ name }) => pinned.includes(name)),
        ...PAGES.filter(({ name }) => !pinned.includes(name)),
    ];

    return (
        <ul className="mx-auto w-full max-w-md divide-y divide-border">
            {pages.map(({ name, text, picture }) => (
                <li key={name} className="flex items-center gap-2 py-3">
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${String(picture)}.webp`}
                        alt=""
                        className="h-11 w-16 rounded-md object-cover"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{name}</p>
                        <p className="text-xs text-muted-foreground">{text}</p>
                    </div>
                    <Toggle
                        variant="primary-ghost"
                        size="icon-sm"
                        aria-label={`Pin ${name}`}
                        pressed={pinned.includes(name)}
                        onPressedChange={(pressed) => {
                            setPinned(
                                pressed
                                    ? [...pinned, name]
                                    : pinned.filter((other) => other !== name),
                            );
                        }}
                    >
                        <PinIcon
                            aria-hidden="true"
                            className={cn(
                                pinned.includes(name) && "fill-current",
                            )}
                        />
                    </Toggle>
                </li>
            ))}
        </ul>
    );
}
