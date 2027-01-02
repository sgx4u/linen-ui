"use client";

import { type JSX, useState } from "react";

import {
    ImageCropper,
    ImageCropperArea,
    ImageCropperZoom,
} from "@/components/ui/image-cropper";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const RATIOS: Record<string, number | undefined> = {
    "1:1": 1,
    "4:3": 4 / 3,
    "16:9": 16 / 9,
    Free: undefined,
};

export function ImageCropperRatiosDemo(): JSX.Element {
    const [ratio, setRatio] = useState("4:3");

    return (
        <ImageCropper
            src={`${URLS.IMAGE_URLS.NATURE}/75.webp`}
            alt="A painted woman among red flowers"
            aspect={RATIOS[ratio]}
            className="mx-auto max-w-lg items-center"
        >
            <ToggleGroup
                label="Shape of the crop"
                variant="outline"
                value={[ratio]}
                onValueChange={([next]) => {
                    if (next !== undefined) setRatio(next);
                }}
            >
                {Object.keys(RATIOS).map((name) => (
                    <ToggleGroupItem key={name} value={name}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <ImageCropperArea />
            <ImageCropperZoom />
        </ImageCropper>
    );
}
