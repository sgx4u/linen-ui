"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { Image } from "@/components/ui/image";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const PARTS = [
    { name: "Left", className: "object-left" },
    { name: "Center", className: "object-center" },
    { name: "Right", className: "object-right" },
];

export function ImagePositionDemo(): JSX.Element {
    const [part, setPart] = useState("Center");

    return (
        <div className="flex w-full max-w-60 flex-col items-center gap-3">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/67.webp`}
                alt="A bridge in a city, half by day and half by night"
                className={cn(
                    "aspect-3/4 w-full rounded-xl transition-[object-position] duration-500 motion-reduce:transition-none",
                    PARTS.find(({ name }) => name === part)?.className,
                )}
            />
            <ToggleGroup
                label="Part to show"
                size="sm"
                value={[part]}
                onValueChange={([next]) => {
                    if (next !== undefined) setPart(next);
                }}
            >
                {PARTS.map(({ name }) => (
                    <ToggleGroupItem key={name} value={name}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
