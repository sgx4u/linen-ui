"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { Slider } from "@/components/ui/slider";

export function AspectRatioDefaultDemo(): JSX.Element {
    const [width, setWidth] = useState(100);

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-3">
            {/* This box keeps its room, so the slider stays where it is. */}
            <div className="flex aspect-video w-full items-center justify-center">
                <div style={{ width: `${width}%` }}>
                    <AspectRatio ratio="video" className="relative rounded-xl">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/103.webp`}
                            alt="The keys of a piano"
                            loading="eager"
                        />
                        <Badge
                            size="2xl"
                            className="absolute inset-0 m-auto size-fit bg-light text-dark"
                        >
                            16:9
                        </Badge>
                    </AspectRatio>
                </div>
            </div>

            <div className="w-64 max-w-full">
                <Slider
                    label="Width"
                    min={40}
                    max={100}
                    value={width}
                    onValueChange={(value) => setWidth(value as number)}
                />
            </div>
        </div>
    );
}
