"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { StatsModule } from "@/components/ui/stats-module";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const original = { name: "Original", width: 800, height: 450 };

const crops = [
    original,
    { name: "Wide", width: 800, height: 267 },
    { name: "Square", width: 450, height: 450 },
];

export function StatsModuleDemo(): JSX.Element {
    const [crop, setCrop] = useState(original);

    return (
        <div className="grid w-full max-w-2xl items-center gap-6 tablet:grid-cols-[3fr_2fr]">
            <div className="flex h-52 items-center justify-center rounded-xl bg-muted-accent p-6">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/38.webp`}
                    alt="Many small violet roses"
                    className="max-h-full max-w-full rounded-md object-cover"
                    style={{ aspectRatio: `${crop.width} / ${crop.height}` }}
                />
            </div>
            <div className="space-y-6">
                <ToggleGroup
                    label="Crop"
                    size="sm"
                    value={[crop.name]}
                    onValueChange={([next]) => {
                        const found = crops.find(({ name }) => name === next);
                        if (found) setCrop(found);
                    }}
                >
                    {crops.map(({ name }) => (
                        <ToggleGroupItem key={name} value={name} size="sm">
                            {name}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <div className="grid grid-cols-2 gap-4">
                    <StatsModule
                        label="Width"
                        value={`${crop.width}px`}
                        helper={`From ${original.width}px`}
                        trend={crop.width < original.width ? "down" : "neutral"}
                    />
                    <StatsModule
                        label="Height"
                        value={`${crop.height}px`}
                        helper={`From ${original.height}px`}
                        trend={
                            crop.height < original.height ? "down" : "neutral"
                        }
                    />
                </div>
            </div>
        </div>
    );
}
