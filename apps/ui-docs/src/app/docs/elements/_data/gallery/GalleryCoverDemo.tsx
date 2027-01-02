"use client";

import { type JSX, useState } from "react";
import { CheckIcon, ImageIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import {
    Lightbox,
    LightboxCaption,
    LightboxClose,
    LightboxContent,
    LightboxControls,
    LightboxFigure,
    LightboxHeader,
    LightboxImage,
    LightboxNext,
    LightboxPrevious,
    LightboxThumbnails,
} from "@/components/ui/gallery";
import { Image } from "@/components/ui/image";

const pictures = [
    { file: "100", alt: "Stacked containers in a port" },
    { file: "125", alt: "Pines in white fog" },
    { file: "49", alt: "Green maple leaves against the light" },
    { file: "67", alt: "A bridge in a city, half by day and half by night" },
    { file: "123", alt: "A small pink rose in a dark garden" },
].map(({ file, alt }) => ({
    src: `${URLS.IMAGE_URLS.NATURE}/${file}.webp`,
    alt,
    caption: alt,
}));

export function GalleryCoverDemo(): JSX.Element {
    const [cover, setCover] = useState(0);
    const [index, setIndex] = useState<number | null>(null);
    const isCover = index === cover;

    return (
        <div className="w-full max-w-md overflow-hidden rounded-xl border">
            <Image
                src={pictures[cover]?.src ?? ""}
                alt={pictures[cover]?.alt ?? ""}
                className="h-48 w-full object-cover"
            />
            <div className="flex items-center gap-2 p-3">
                <div className="flex-1">
                    <p className="text-sm font-semibold">My docs site</p>
                    <p className="text-sm text-muted-foreground">
                        Your start page
                    </p>
                </div>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIndex(cover)}
                >
                    <ImageIcon aria-hidden="true" />
                    Change cover
                </Button>
            </div>
            <Lightbox
                pictures={pictures}
                index={index}
                onIndexChange={setIndex}
            >
                <LightboxContent aria-label="Choose a cover">
                    <LightboxHeader>
                        <Button
                            disabled={isCover}
                            focusableWhenDisabled
                            className="rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                            onClick={() => {
                                if (index !== null) setCover(index);
                                setIndex(null);
                            }}
                        >
                            {isCover && <CheckIcon aria-hidden="true" />}
                            {isCover ? "Your cover now" : "Use as cover"}
                        </Button>
                        <LightboxClose />
                    </LightboxHeader>
                    <LightboxFigure>
                        <LightboxImage />
                        <LightboxControls>
                            <LightboxPrevious />
                            <LightboxNext />
                        </LightboxControls>
                        <LightboxCaption />
                    </LightboxFigure>
                    <LightboxThumbnails />
                </LightboxContent>
            </Lightbox>
        </div>
    );
}
