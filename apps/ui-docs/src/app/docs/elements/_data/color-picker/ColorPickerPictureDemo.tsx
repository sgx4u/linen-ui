"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { ColorPickerModule } from "@/components/ui/color-picker-module";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";

export function ColorPickerPictureDemo(): JSX.Element {
    const [overlay, setOverlay] = useState("linear-gradient(90deg, #1e1b4be6 0%, #7c3aed33 100%)");

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <AspectRatio ratio="wide" className="relative rounded-xl">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/147.webp`}
                    alt="Dry red petals in the sun"
                />
                <div
                    style={{ background: overlay }}
                    className="absolute inset-0 flex flex-col justify-center p-6 text-light"
                >
                    <Text variant="subtitle">Build your next page</Text>
                    <Text variant="small" className="text-light">
                        Start from an element and make it yours.
                    </Text>
                </div>
            </AspectRatio>
            <ColorPickerModule
                label="Overlay"
                mode="both"
                alpha
                value={overlay}
                onValueChange={setOverlay}
                className="w-full"
            />
        </div>
    );
}
