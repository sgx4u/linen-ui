"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { StickyBox } from "@/components/ui/sticky-box";

const components = [
    { name: "Accordion", text: "Opens sections" },
    { name: "Badge", text: "Marks a small detail" },
    { name: "Button", text: "Starts an action" },
    { name: "Calendar", text: "Picks a day" },
    { name: "Card", text: "Groups related content" },
    { name: "Dialog", text: "Asks before going on" },
    { name: "Pagination", text: "Changes the page" },
    { name: "Select", text: "Picks from a list" },
    { name: "Table", text: "Shows rows of data" },
    { name: "Tooltip", text: "Explains on hover" },
];

export function StickyBoxBottomDemo(): JSX.Element {
    const [picked, setPicked] = useState(["Badge", "Button"]);

    return (
        <div className="relative h-80 w-full max-w-lg overflow-y-auto rounded-xl border">
            <ul className="divide-y divide-border">
                {components.map(({ name, text }) => (
                    <li
                        key={name}
                        className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-3 hover:bg-muted-accent"
                    >
                        <Checkbox
                            label={name}
                            checked={picked.includes(name)}
                            onCheckedChange={(checked) =>
                                setPicked(
                                    checked
                                        ? [...picked, name]
                                        : picked.filter((one) => one !== name),
                                )
                            }
                        />
                        <span className="text-sm text-muted-foreground">
                            {text}
                        </span>
                    </li>
                ))}
            </ul>

            <StickyBox edge="bottom">
                <div className="flex items-center gap-2 border-t bg-background p-3 ps-4">
                    <p
                        className="flex-1 text-sm font-medium"
                        aria-live="polite"
                    >
                        {picked.length} selected
                    </p>
                    <Button
                        size="sm"
                        variant="ghost"
                        disabled={picked.length === 0}
                        focusableWhenDisabled
                        onClick={() => setPicked([])}
                    >
                        Clear
                    </Button>
                    <Button
                        size="sm"
                        disabled={picked.length === components.length}
                        focusableWhenDisabled
                        onClick={() =>
                            setPicked(components.map(({ name }) => name))
                        }
                    >
                        Select all
                    </Button>
                </div>
            </StickyBox>
        </div>
    );
}
