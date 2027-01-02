"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { toasts } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const DURATIONS = [
    { name: "2 seconds", value: 2000 },
    { name: "Default", value: 5000 },
    { name: "Until closed", value: Infinity },
];

export function ToastDurationDemo(): JSX.Element {
    const [name, setName] = useState("Default");

    return (
        <div className="grid justify-items-center gap-3">
            <ToggleGroup
                label="How long the message stays"
                size="md"
                value={[name]}
                onValueChange={([next]) => {
                    if (next !== undefined) setName(next);
                }}
                className="flex-nowrap"
            >
                {DURATIONS.map((item) => (
                    <ToggleGroupItem
                        key={item.name}
                        value={item.name}
                        className="px-2 mobile:px-3"
                    >
                        {item.name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <Button
                onClick={() => {
                    const duration = DURATIONS.find(
                        (item) => item.name === name,
                    )?.value;
                    toasts.add({
                        title: "Theme not saved",
                        description:
                            duration === Infinity
                                ? "This message waits until you close it."
                                : `This message leaves after ${String((duration ?? 0) / 1000)} seconds.`,
                        status: "warn",
                        duration,
                    });
                }}
            >
                Show the message
            </Button>
        </div>
    );
}
