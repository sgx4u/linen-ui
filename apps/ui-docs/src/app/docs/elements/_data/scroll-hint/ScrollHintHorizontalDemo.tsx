"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { ScrollHint } from "@/components/ui/scroll-hint";

const GROUPS = [
    "All",
    "Forms",
    "Menus",
    "Layout",
    "Overlays",
    "Charts",
    "Agent",
    "Text",
    "Feedback",
];

export function ScrollHintHorizontalDemo(): JSX.Element {
    const [group, setGroup] = useState("All");

    return (
        <ScrollHint
            label="Component groups"
            orientation="horizontal"
            className="h-auto w-full max-w-sm rounded-md"
        >
            {/* The padding leaves room for the focus ring of a button. */}
            <div className="flex w-max gap-2 p-1">
                {GROUPS.map((name) => (
                    <Button
                        key={name}
                        size="sm"
                        variant={name === group ? "primary" : "outline"}
                        aria-pressed={name === group}
                        onClick={() => setGroup(name)}
                    >
                        {name}
                    </Button>
                ))}
            </div>
        </ScrollHint>
    );
}
