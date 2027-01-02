"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { Slider } from "@/components/ui/slider";

export function SliderEffectsDemo(): JSX.Element {
    const [zoom, setZoom] = useState(140);

    return (
        <div className="w-full max-w-md">
            <div className="overflow-hidden rounded-xl">
                <img
                    src={`${URLS.IMAGE_URLS.NATURE}/72.webp`}
                    alt="Three hexagons over a blue bay"
                    className="h-52 w-full origin-[70%_35%] object-cover"
                    style={{ scale: `${zoom}%` }}
                />
            </div>
            <Slider
                label="Zoom"
                labelHidden
                min={100}
                max={300}
                value={zoom}
                onValueChange={(value) => setZoom(value as number)}
                valueText={(value) => `${value}%`}
                showValue
                effects={["tilt"]}
                className="mt-14"
            />
            <p className="mt-3 text-center text-sm text-muted-foreground">
                Move it fast, and the value leans back.
            </p>
        </div>
    );
}
