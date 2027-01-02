"use client";

import { type JSX, useState } from "react";

import { cn } from "linen-ui";

import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export function SliderDisabledDemo(): JSX.Element {
    const [moving, setMoving] = useState(false);
    const [speed, setSpeed] = useState(300);

    return (
        <div className="w-full max-w-sm space-y-4">
            <Switch
                label="Use motion"
                checked={moving}
                onCheckedChange={setMoving}
            />
            <div className="space-y-1.5">
                <div
                    className={cn(
                        "flex justify-between text-sm",
                        !moving && "opacity-50",
                    )}
                    aria-hidden="true"
                >
                    <span className="font-medium">Speed</span>
                    <span className="tabular-nums">{speed}ms</span>
                </div>
                <Slider
                    label="Speed"
                    labelHidden
                    disabled={!moving}
                    min={100}
                    max={1000}
                    step={50}
                    value={speed}
                    onValueChange={(value) => setSpeed(value as number)}
                    valueText={(value) => `${value} milliseconds`}
                />
            </div>
            <p className="text-sm text-muted-foreground">
                {moving
                    ? "Menus and dialogs move at this speed."
                    : "Turn on motion to choose a speed."}
            </p>
        </div>
    );
}
