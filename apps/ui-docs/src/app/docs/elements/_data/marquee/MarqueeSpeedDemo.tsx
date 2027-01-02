"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Marquee } from "@/components/ui/marquee";
import { Slider } from "@/components/ui/slider";

export function MarqueeSpeedDemo(): JSX.Element {
    const [speed, setSpeed] = useState(60);
    const [paused, setPaused] = useState(false);

    return (
        <div className="w-full max-w-lg space-y-6">
            <Marquee speed={speed} paused={paused} gap="xl">
                {["Read it", "Change it", "Keep it"].map((words) => (
                    <span
                        key={words}
                        className="text-4xl font-bold laptop:text-5xl"
                    >
                        {words}
                    </span>
                ))}
            </Marquee>
            <div className="flex items-end gap-2">
                <Button
                    variant="outline"
                    size="icon"
                    aria-label={paused ? "Play" : "Pause"}
                    onClick={() => {
                        setPaused(!paused);
                    }}
                >
                    {paused ? <PlayIcon /> : <PauseIcon />}
                </Button>
                <Slider
                    label="Speed"
                    className="flex-1"
                    min={10}
                    max={200}
                    value={speed}
                    onValueChange={(next) => {
                        setSpeed(next as number);
                    }}
                />
            </div>
        </div>
    );
}
