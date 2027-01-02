"use client";

import { type JSX, useState } from "react";

import { Link } from "@/components/ui/link";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const PAGES = [
    { title: "Label", href: "/docs/elements/label" },
    { title: "Link", href: "/docs/elements/link" },
    { title: "List", href: "/docs/elements/list" },
];

/** The page that is open now. */
const CURRENT = "/docs/elements/link";

const MARKS = ["underline", "dot", "bar", "fill"] as const;
const SIDES = ["bottom", "top", "start", "end"] as const;

export function LinkCurrentDemo(): JSX.Element {
    const [mark, setMark] = useState<(typeof MARKS)[number]>("underline");
    const [side, setSide] = useState<(typeof SIDES)[number]>("bottom");
    const hasSide = mark === "dot" || mark === "bar";

    return (
        <div className="flex w-full max-w-md flex-col items-center gap-6">
            <nav
                aria-label="Example pages"
                className="flex h-16 w-full items-center justify-center gap-6 rounded-xl bg-muted-accent"
            >
                {PAGES.map(({ title, href }) => (
                    <Link
                        key={href}
                        href={href}
                        active={href === CURRENT}
                        mark={mark}
                        markSide={side}
                    >
                        {title}
                    </Link>
                ))}
            </nav>
            <div className="flex flex-col items-center gap-2">
                <ToggleGroup
                    label="Mark of the current page"
                    size="sm"
                    value={[mark]}
                    onValueChange={([next]) => {
                        const chosen = MARKS.find((one) => one === next);
                        if (chosen) setMark(chosen);
                    }}
                >
                    {MARKS.map((one) => (
                        <ToggleGroupItem
                            key={one}
                            value={one}
                            className="px-3 capitalize"
                        >
                            {one}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <ToggleGroup
                    label="Side of the mark"
                    size="sm"
                    disabled={!hasSide}
                    value={[side]}
                    onValueChange={([next]) => {
                        const chosen = SIDES.find((one) => one === next);
                        if (chosen) setSide(chosen);
                    }}
                >
                    {SIDES.map((one) => (
                        <ToggleGroupItem
                            key={one}
                            value={one}
                            className="px-3 capitalize"
                        >
                            {one}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
            </div>
        </div>
    );
}
