"use client";

import { type JSX, useEffect, useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const COMPONENTS = [
    "Avatar",
    "Badge",
    "Button",
    "Card",
    "Dialog",
    "Input",
    "Select",
    "Tabs",
];

export function ProgressTaskDemo(): JSX.Element {
    const [added, setAdded] = useState(3);
    const [isRunning, setIsRunning] = useState(false);

    const isDone = added === COMPONENTS.length;
    const isActive = isRunning && !isDone;

    useEffect(() => {
        if (!isActive) return undefined;
        const timer = setInterval(() => setAdded((count) => count + 1), 700);

        return () => clearInterval(timer);
    }, [isActive]);

    function press(): void {
        if (isDone) setAdded(0);
        setIsRunning(isDone || !isRunning);
    }

    let text = `Paused at ${COMPONENTS[added]}`;
    if (isActive) text = `Adding ${COMPONENTS[added]}…`;
    if (isDone) text = "All components added";

    let button = { label: "Continue", icon: PlayIcon };
    if (isActive) button = { label: "Pause", icon: PauseIcon };
    if (isDone) button = { label: "Start again", icon: RotateCcwIcon };

    return (
        <div className="flex w-full max-w-sm items-center gap-2 text-sm">
            <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex justify-between gap-2">
                    <span className="truncate font-medium">{text}</span>
                    <span className="shrink-0 tabular-nums">
                        {added} of {COMPONENTS.length}
                    </span>
                </div>
                <Progress
                    value={added}
                    max={COMPONENTS.length}
                    label="Adding components"
                    fill={isActive ? "striped" : "solid"}
                    variant={isDone ? "success" : "primary"}
                />
            </div>
            <Button
                variant="outline"
                size="icon"
                aria-label={button.label}
                onClick={press}
            >
                <button.icon aria-hidden="true" />
            </Button>
        </div>
    );
}
