"use client";

import {
    ComponentIcon,
    FileTextIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";
import { type JSX, useState } from "react";

import { RelativeTime } from "@/components/ui/relative-time";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const EVENTS = [
    { text: "Changed the theme colors", icon: PaletteIcon, passed: 20_000 },
    {
        text: "Added the Kanban module",
        icon: ComponentIcon,
        passed: 12 * MINUTE,
    },
    { text: "Rewrote the install page", icon: FileTextIcon, passed: 5 * HOUR },
    { text: "Put the first page online", icon: RocketIcon, passed: 26 * HOUR },
];

export function RelativeTimeDefaultDemo(): JSX.Element {
    const [now] = useState(() => Date.now());

    return (
        <ul className="w-full max-w-md divide-y divide-border">
            {EVENTS.map(({ text, icon: EventIcon, passed }) => (
                <li key={text} className="flex items-center gap-1.5 py-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent">
                        <EventIcon aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                        <p className="text-sm font-medium">{text}</p>
                        <RelativeTime
                            date={now - passed}
                            className="text-sm text-muted-foreground"
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}
