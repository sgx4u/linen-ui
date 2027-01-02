"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Image } from "@/components/ui/image";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";
import { URLS } from "@/constants/url.constant";

const CHANGES = [
    { name: "Zoom", keys: "z", look: "scale-150" },
    { name: "Flip", keys: "shift+f", look: "-scale-x-100" },
    { name: "Gray", keys: "shift+g", look: "grayscale" },
    { name: "Warm", keys: "alt+w", look: "sepia" },
];

export function KeyboardShortcutDefaultDemo(): JSX.Element {
    const [active, setActive] = useState<string[]>([]);

    function toggle(name: string): void {
        setActive((previous) =>
            previous.includes(name)
                ? previous.filter((item) => item !== name)
                : [...previous, name],
        );
    }

    /** The classes of a change while it is on. */
    function lookOf(name: string): string | undefined {
        return active.includes(name)
            ? CHANGES.find((change) => change.name === name)?.look
            : undefined;
    }

    return (
        <div className="w-full max-w-xl space-y-3">
            <div className="overflow-hidden rounded-xl">
                {/* Zoom and flip are both a scale, so each has its own box. */}
                <div
                    className={cn(
                        "transition-transform duration-300 motion-reduce:transition-none",
                        lookOf("Flip"),
                    )}
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/145.webp`}
                        alt="Pink and white petals on a branch"
                        className={cn(
                            "aspect-video w-full transition duration-300 motion-reduce:transition-none",
                            lookOf("Zoom"),
                            lookOf("Gray"),
                            lookOf("Warm"),
                        )}
                        loading="eager"
                    />
                </div>
            </div>
            <div
                role="group"
                aria-label="Change the picture"
                className="grid grid-cols-2 gap-4 mobile:grid-cols-4"
            >
                {CHANGES.map(({ name, keys }) => (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={active.includes(name)}
                        onClick={() => toggle(name)}
                        className="flex flex-col items-center gap-1.5 rounded-xl border p-4 text-sm font-medium transition-colors hover:bg-muted-accent aria-pressed:border-primary aria-pressed:bg-muted-accent"
                    >
                        <KeyboardShortcut
                            keys={keys}
                            variant="filled"
                            size="lg"
                            className="text-foreground"
                        />
                        {name}
                    </button>
                ))}
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Press the keys to change the picture. Press them again to undo.
            </p>
        </div>
    );
}
