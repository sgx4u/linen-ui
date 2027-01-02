"use client";

import { type JSX, useState } from "react";

import { Slider } from "@/components/ui/slider";

export function SliderValueDemo(): JSX.Element {
    const [size, setSize] = useState(24);

    return (
        <div className="w-full max-w-md space-y-6">
            <p
                className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-muted-accent px-4 text-center leading-tight font-semibold"
                style={{ fontSize: size }}
            >
                Make it yours
            </p>
            <div className="flex items-end gap-2 pt-9">
                <span className="text-sm leading-6" aria-hidden="true">
                    A
                </span>
                <Slider
                    label="Text size"
                    labelHidden
                    min={12}
                    max={40}
                    step={4}
                    value={size}
                    onValueChange={(value) => setSize(value as number)}
                    valueText={(value) => `${value}px`}
                    showValue
                />
                <span className="text-2xl leading-6" aria-hidden="true">
                    A
                </span>
            </div>
        </div>
    );
}
