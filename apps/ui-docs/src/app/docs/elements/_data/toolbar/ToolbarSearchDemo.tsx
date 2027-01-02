"use client";

import { useState, type JSX } from "react";
import Link from "next/link";
import { ArrowDownAZ, ArrowUpAZ, LayoutGrid, List } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";

const ELEMENTS = [
    "accordion",
    "button",
    "calendar",
    "dialog",
    "drawer",
    "popover",
    "select",
    "tooltip",
];

export function ToolbarSearchDemo(): JSX.Element {
    const [words, setWords] = useState("");
    const [reversed, setReversed] = useState(false);
    const [grid, setGrid] = useState(true);
    const found = ELEMENTS.filter((name) => name.includes(words.toLowerCase()));
    if (reversed) found.reverse();

    return (
        <div className="w-full max-w-md">
            <Toolbar label="Find an element" className="w-full">
                <Input
                    aria-label="Search elements"
                    type="search"
                    size="sm"
                    placeholder="Search elements"
                    className="min-w-0 flex-1"
                    value={words}
                    onChange={(event) => setWords(event.target.value)}
                />
                <ToolbarSeparator />
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={reversed ? "Sort A to Z" : "Sort Z to A"}
                    onClick={() => setReversed(!reversed)}
                >
                    {reversed ? (
                        <ArrowUpAZ aria-hidden="true" />
                    ) : (
                        <ArrowDownAZ aria-hidden="true" />
                    )}
                </Button>
                <Toggle
                    aria-label="Grid"
                    size="icon-sm"
                    pressed={grid}
                    onPressedChange={setGrid}
                >
                    {grid ? (
                        <LayoutGrid className="size-4" aria-hidden="true" />
                    ) : (
                        <List className="size-4" aria-hidden="true" />
                    )}
                </Toggle>
            </Toolbar>
            <ul
                className={cn(
                    "mbs-3 grid min-h-52 content-start gap-4",
                    grid ? "grid-cols-2" : "grid-cols-1",
                )}
            >
                {found.map((name) => (
                    <li key={name}>
                        <Link
                            href={`/docs/elements/${name}`}
                            className="block rounded-md border px-3 py-1.5 text-sm capitalize hover:bg-muted-accent"
                        >
                            {name}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
