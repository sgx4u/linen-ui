"use client";

import { FileTextIcon, KeyRoundIcon, LinkIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Timer } from "@/components/ui/timer";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const ROWS = [
    {
        name: "Sign-in code",
        after: "Then you ask for a new one",
        icon: KeyRoundIcon,
        length: 10 * MINUTE,
    },
    {
        name: "Shared preview",
        after: "Then the link closes",
        icon: LinkIcon,
        length: 2 * DAY,
    },
    {
        name: "Deleted page",
        after: "Then it is gone for good",
        icon: FileTextIcon,
        length: 30 * DAY,
    },
];

export function TimerListDemo(): JSX.Element {
    const [now] = useState(() => Date.now());

    return (
        <ul className="mx-auto w-full max-w-md divide-y divide-border">
            {ROWS.map(({ name, after, icon: RowIcon, length }) => (
                <li key={name} className="flex items-center gap-2 py-3">
                    <span className="hidden size-10 shrink-0 items-center justify-center rounded-md bg-muted-accent mobile:flex">
                        <RowIcon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="font-semibold">{name}</p>
                        <p className="text-xs text-muted-foreground">{after}</p>
                    </div>
                    <Timer
                        endsAt={new Date(now + length).toISOString()}
                        label={`${name}, time left`}
                        className="text-sm font-medium whitespace-nowrap tabular-nums"
                    />
                </li>
            ))}
        </ul>
    );
}
