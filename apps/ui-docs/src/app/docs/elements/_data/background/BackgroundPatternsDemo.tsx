"use client";

import { type JSX, useState } from "react";

import { Background } from "@/components/ui/background";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const PATTERNS = [
    "dots",
    "grid",
    "checker",
    "stripes",
    "hatch",
    "crosses",
    "plus",
    "zigzag",
    "waves",
    "lanterns",
    "scales",
    "petals",
    "leaves",
    "diamonds",
    "hexagons",
    "triangles",
    "bricks",
    "noise",
] as const;

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

const FADES = [
    "none",
    "top",
    "bottom",
    "start",
    "end",
    "edges",
    "center",
] as const;

export function BackgroundPatternsDemo(): JSX.Element {
    const [size, setSize] = useState<(typeof SIZES)[number]>("md");
    const [fade, setFade] = useState<(typeof FADES)[number]>("none");

    return (
        <div className="flex w-full flex-col gap-4">
            <div className="flex flex-col gap-3 text-sm">
                <div className="flex items-start gap-3">
                    <span className="w-10 shrink-0 pt-1.5" aria-hidden="true">
                        Size
                    </span>
                    <ToggleGroup
                        label="Size of the pattern"
                        size="sm"
                        value={[size]}
                        onValueChange={([next]) => {
                            const chosen = SIZES.find((one) => one === next);
                            if (chosen) setSize(chosen);
                        }}
                    >
                        {SIZES.map((one) => (
                            <ToggleGroupItem
                                key={one}
                                value={one}
                                className="w-auto px-3 whitespace-nowrap"
                            >
                                {one}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
                <div className="flex items-start gap-3">
                    <span className="w-10 shrink-0 pt-1.5" aria-hidden="true">
                        Fade
                    </span>
                    <ToggleGroup
                        label="Where the pattern fades out"
                        size="sm"
                        value={[fade]}
                        onValueChange={([next]) => {
                            const chosen = FADES.find((one) => one === next);
                            if (chosen) setFade(chosen);
                        }}
                    >
                        {FADES.map((one) => (
                            <ToggleGroupItem
                                key={one}
                                value={one}
                                className="w-auto px-3 whitespace-nowrap"
                            >
                                {one}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-4">
                {PATTERNS.map((pattern) => (
                    <div
                        key={pattern}
                        className="relative flex h-40 items-end overflow-hidden rounded-xl border p-3"
                    >
                        <Background
                            variant="pattern"
                            pattern={pattern}
                            patternSize={size}
                            fade={fade}
                            className="absolute inset-0"
                        />
                        <span className="relative rounded-md bg-background px-2 py-0.5 text-sm font-medium">
                            {pattern}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
