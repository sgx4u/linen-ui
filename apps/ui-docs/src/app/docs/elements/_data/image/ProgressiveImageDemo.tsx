"use client";

import { type JSX, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const smallImage = `${URLS.IMAGE_URLS.DOCS}/small-image.jpg`;
const largeImage = `${URLS.IMAGE_URLS.DOCS}/large-image.jpg`;

export function ProgressiveImageDemo(): JSX.Element {
    const [src, setSrc] = useState(smallImage);
    const [loadedSrc, setLoadedSrc] = useState(smallImage);
    const isLarge = src === largeImage;
    const isLoading = src !== loadedSrc;

    return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <div className="relative w-full">
                <Image
                    src={src}
                    placeholder={smallImage}
                    alt="Pink and purple hydrangeas in the dark"
                    className="h-64 w-full rounded-xl mobile:h-80"
                    onLoad={() => setLoadedSrc(src)}
                />
                <Badge
                    role="status"
                    className="absolute start-3 top-3 bg-light text-dark"
                >
                    {isLoading
                        ? "Loading the full picture"
                        : isLarge
                          ? "Full picture, 7.8 MB"
                          : "Small picture, 21 KB"}
                </Badge>
            </div>
            <Button
                variant="outline"
                onClick={() => setSrc(isLarge ? smallImage : largeImage)}
            >
                {isLarge
                    ? "Back to the small picture"
                    : "Load the full picture"}
            </Button>
        </div>
    );
}
