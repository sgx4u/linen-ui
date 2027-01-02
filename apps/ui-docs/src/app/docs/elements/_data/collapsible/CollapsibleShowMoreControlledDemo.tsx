"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { ShowMore } from "@/components/ui/show-more";

const NOTES = [
    {
        title: "Theme notes",
        text: "Colors, radius and motion are tokens. Set them once in your global stylesheet and both the light and the dark look follow from there.",
    },
    {
        title: "Layout notes",
        text: "Stack and Grid place things with the same named gaps, so pages built by different people still line up with each other.",
    },
];

export function CollapsibleShowMoreControlledDemo(): JSX.Element {
    const [open, setOpen] = useState<readonly string[]>([]);
    const allOpen = open.length === NOTES.length;

    return (
        <div className="flex w-full max-w-md flex-col items-start gap-4">
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    setOpen(allOpen ? [] : NOTES.map((note) => note.title));
                }}
            >
                {allOpen ? "Close all" : "Open all"}
            </Button>
            {NOTES.map(({ title, text }) => (
                <div key={title}>
                    <p className="text-sm font-semibold">{title}</p>
                    <ShowMore
                        lines={1}
                        open={open.includes(title)}
                        onOpenChange={(next) => {
                            setOpen((old) =>
                                next
                                    ? [...old, title]
                                    : old.filter((one) => one !== title),
                            );
                        }}
                        className="text-sm text-muted-foreground"
                    >
                        <p>{text}</p>
                    </ShowMore>
                </div>
            ))}
        </div>
    );
}
