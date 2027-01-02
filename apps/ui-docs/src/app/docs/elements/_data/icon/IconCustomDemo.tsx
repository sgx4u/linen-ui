"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const PAGES = [
    {
        name: "Home",
        shapes: (
            <>
                <path d="M3 11 12 3l9 8v10H3Z" />
                <path d="M10 21v-6h4v6" />
            </>
        ),
    },
    {
        name: "Guides",
        shapes: (
            <>
                <path d="M12 6v15" />
                <path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 3 2-3 5-3 9-3V4c-4 0-7 0-9 2Z" />
            </>
        ),
    },
    {
        name: "Colors",
        shapes: (
            <>
                <circle cx="12" cy="8" r="5" />
                <circle cx="8" cy="15" r="5" />
                <circle cx="16" cy="15" r="5" />
            </>
        ),
    },
    {
        name: "Record",
        shapes: (
            <>
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
            </>
        ),
    },
];

export function IconCustomDemo(): JSX.Element {
    const [current, setCurrent] = useState("Home");

    return (
        <nav
            aria-label="App pages"
            className="flex w-full max-w-sm gap-1 rounded-xl border p-1 shadow-md"
        >
            {PAGES.map(({ name, shapes }) => (
                <Button
                    key={name}
                    variant="ghost"
                    aria-current={name === current ? "page" : undefined}
                    className="h-auto min-w-0 flex-1 flex-col gap-1.5 rounded-[calc(var(--radius-xl)-5px)] px-1 py-2 text-xs text-muted-foreground aria-[current=page]:bg-muted-light aria-[current=page]:text-foreground"
                    onClick={() => setCurrent(name)}
                >
                    <Icon size="lg">{shapes}</Icon>
                    {name}
                </Button>
            ))}
        </nav>
    );
}
