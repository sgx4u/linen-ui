"use client";

import { type JSX, useState } from "react";
import { PlayIcon } from "lucide-react";

import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";

/** What moves, by the class that says how. */
const LINES = [
    { name: "duration-fast", classes: "duration-fast ease-slide" },
    { name: "duration-normal", classes: "duration-normal ease-slide" },
    { name: "duration-slow", classes: "duration-slow ease-slide" },
    { name: "ease-appear", classes: "duration-700 ease-appear" },
    { name: "ease-slide", classes: "duration-700 ease-slide" },
    { name: "ease-spring", classes: "duration-700 ease-spring" },
];

/** Renders a dot for each speed and curve of the theme, which a press moves. */
export function SpeedDemo(): JSX.Element {
    const [isMoved, setIsMoved] = useState(false);

    return (
        <div className="mbs-3 space-y-6 rounded-xl border bg-background p-6">
            <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMoved(!isMoved)}
            >
                <PlayIcon aria-hidden="true" />
                Play
            </Button>
            <ul className="space-y-4">
                {LINES.map(({ name, classes }) => (
                    <li
                        key={name}
                        className="grid items-center gap-x-6 gap-y-1.5 mobile:grid-cols-[9rem_1fr]"
                    >
                        <code className="text-sm">{name}</code>
                        <span className="block rounded-full bg-muted-accent p-1">
                            {/* As wide as the way of the dot, which is at its start. */}
                            <span
                                className={cn(
                                    "me-5 block transition-transform motion-reduce:transition-none",
                                    classes,
                                    isMoved && "translate-x-full",
                                )}
                            >
                                <span className="block size-5 rounded-full bg-secondary" />
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
