import Link from "next/link";
import type { JSX } from "react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";

const ROWS = [
    ["accordion", "badge", "button", "calendar", "card", "carousel", "chart"],
    ["dialog", "drawer", "field", "gallery", "input", "menubar", "popover"],
    ["select", "sidebar", "slider", "stepper", "table", "tabs", "timeline"],
];

/** The colors of the items, which go on from one row to the next. */
const COLORS = [
    "bg-tone-7-dark hover:bg-tone-7-dark",
    "bg-tone-1-dark hover:bg-tone-1-dark",
    "bg-tone-8-dark hover:bg-tone-8-dark",
    "bg-tone-4-dark hover:bg-tone-4-dark",
    "bg-tone-10-dark hover:bg-tone-10-dark",
    "bg-tone-6-dark hover:bg-tone-6-dark",
    "bg-tone-2-dark hover:bg-tone-2-dark",
    "bg-tone-9-dark hover:bg-tone-9-dark",
    "bg-tone-3-dark hover:bg-tone-3-dark",
    "bg-tone-5-dark hover:bg-tone-5-dark",
];

export function MarqueeRowsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-2xl space-y-3">
            {ROWS.map((row, index) => (
                <Marquee
                    key={row[0]}
                    label={`Elements, row ${index + 1}`}
                    gap="xs"
                    speed={30}
                    reverse={index % 2 === 1}
                    className="py-1"
                >
                    {row.map((name, place) => (
                        <Button
                            key={name}
                            asChild
                            size="sm"
                            className={cn(
                                "text-background hover:brightness-90",
                                COLORS[
                                    (index * row.length + place) % COLORS.length
                                ],
                            )}
                        >
                            <Link href={`/docs/elements/${name}`}>{name}</Link>
                        </Button>
                    ))}
                </Marquee>
            ))}
        </div>
    );
}
