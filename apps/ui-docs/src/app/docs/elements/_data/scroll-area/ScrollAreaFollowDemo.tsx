"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const NAMES = [
    "accordion",
    "button",
    "card",
    "dialog",
    "field",
    "input",
    "label",
    "popover",
    "select",
    "slider",
    "tabs",
    "toast",
];

const START = 5;

export function ScrollAreaFollowDemo(): JSX.Element {
    const [count, setCount] = useState(START);
    const isDone = count === NAMES.length;

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <div className="h-36 overflow-hidden rounded-xl border">
                <ScrollArea
                    label="What was added"
                    orientation="vertical"
                    follow
                    className="p-3"
                >
                    <ul className="flex flex-col gap-2 font-mono text-xs">
                        {NAMES.slice(0, count).map((name) => (
                            <li key={name}>Added {name}</li>
                        ))}
                    </ul>
                </ScrollArea>
            </div>
            <Button
                size="sm"
                variant="outline"
                className="self-start"
                onClick={() => setCount(isDone ? START : count + 1)}
            >
                {isDone ? "Start again" : "Add the next one"}
            </Button>
        </div>
    );
}
