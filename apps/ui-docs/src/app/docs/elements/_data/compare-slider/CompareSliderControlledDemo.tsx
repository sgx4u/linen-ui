"use client";

import { useState, type JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { CompareSlider } from "@/components/ui/compare-slider";
import { Image } from "@/components/ui/image";

export function CompareSliderControlledDemo(): JSX.Element {
    const [value, setValue] = useState(30);

    return (
        <div className="grid w-full max-w-md justify-items-center gap-3">
            <CompareSlider
                label="Dusk and day"
                value={value}
                onValueChange={setValue}
                before={
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/11.webp`}
                        alt="A mountain ridge at dusk"
                        className="aspect-video w-full"
                    />
                }
                after={
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/125.webp`}
                        alt="Fog over pines"
                        className="aspect-video w-full"
                    />
                }
            />
            <div className="flex flex-wrap justify-center gap-2">
                {(
                    [
                        ["Fog", 0],
                        ["Half", 50],
                        ["Dusk", 100],
                    ] as const
                ).map(([name, next]) => (
                    <Button
                        key={name}
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            setValue(next);
                        }}
                    >
                        {name}
                    </Button>
                ))}
            </div>
        </div>
    );
}
