"use client";

import { type JSX, useState, useSyncExternalStore } from "react";

import { Timer } from "@/components/ui/timer";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const MINUTE = 60_000;

const LENGTHS = [
    { name: "1 hour", value: 60 * MINUTE },
    { name: "1 day", value: 24 * 60 * MINUTE },
    { name: "1 week", value: 7 * 24 * 60 * MINUTE },
];

/** Gives the moment some milliseconds from now. */
function fromNow(length: number): string {
    return new Date(Date.now() + length).toISOString();
}

export function TimerMomentDemo(): JSX.Element {
    const [name, setName] = useState("1 day");
    const [endsAt, setEndsAt] = useState(() => fromNow(24 * 60 * MINUTE));
    // The server's time can be another one, so only the browser shows it.
    const isBrowser = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );

    return (
        <div className="mx-auto grid w-full max-w-sm justify-items-center gap-3">
            <ToggleGroup
                label="How long the shared link works"
                size="md"
                value={[name]}
                onValueChange={([next]) => {
                    const length = LENGTHS.find((item) => item.name === next);
                    if (length === undefined) return;

                    setName(length.name);
                    setEndsAt(fromNow(length.value));
                }}
            >
                {LENGTHS.map((item) => (
                    <ToggleGroupItem key={item.name} value={item.name}>
                        {item.name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <Timer
                endsAt={endsAt}
                label="The shared link works for"
                className="text-2xl font-semibold tabular-nums"
            />
            <p className="text-center text-sm text-muted-foreground">
                The shared link works until{" "}
                <span className="font-medium whitespace-nowrap text-foreground">
                    {isBrowser &&
                        new Date(endsAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                        })}
                </span>
            </p>
        </div>
    );
}
