"use client";

import { type JSX, useState } from "react";
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    MaximizeIcon,
    ZoomInIcon,
    ZoomOutIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Image } from "@/components/ui/image";

const PICTURES = [
    { file: "106.webp", alt: "A bridge tower above the fog" },
    { file: "126.webp", alt: "Leaves after the rain" },
    { file: "60.webp", alt: "A tall tree seen from below" },
];

export function ButtonGroupVariantsDemo(): JSX.Element {
    const [index, setIndex] = useState(0);
    const [zoom, setZoom] = useState(1);

    const { file, alt } = PICTURES[index]!;

    /** Shows the picture that is `step` further, and starts again at the end. */
    const move = (step: number): void => {
        setIndex((index + step + PICTURES.length) % PICTURES.length);
        setZoom(1);
    };

    return (
        <div className="relative aspect-video w-full max-w-lg overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                alt={alt}
                className="size-full object-cover transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `scale(${zoom})` }}
            />

            <ButtonGroup
                label="Zoom"
                orientation="column"
                className="absolute end-3 top-3 *:bg-light *:text-dark hover:brightness-95 *:hover:bg-light"
            >
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Zoom in"
                    focusableWhenDisabled
                    disabled={zoom >= 2}
                    onClick={() => setZoom(zoom + 0.25)}
                >
                    <ZoomInIcon aria-hidden="true" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Zoom out"
                    focusableWhenDisabled
                    disabled={zoom <= 1}
                    onClick={() => setZoom(zoom - 0.25)}
                >
                    <ZoomOutIcon aria-hidden="true" />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Fit the picture"
                    onClick={() => setZoom(1)}
                >
                    <MaximizeIcon aria-hidden="true" />
                </Button>
            </ButtonGroup>

            <ButtonGroup
                label="Pictures"
                orientation="row"
                className="absolute start-3 bottom-3 *:bg-light *:text-dark hover:brightness-95 *:hover:bg-light"
            >
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Previous picture"
                    onClick={() => move(-1)}
                >
                    <ChevronLeftIcon
                        aria-hidden="true"
                        className="rtl:rotate-180"
                    />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Next picture"
                    onClick={() => move(1)}
                >
                    <ChevronRightIcon
                        aria-hidden="true"
                        className="rtl:rotate-180"
                    />
                </Button>
            </ButtonGroup>
        </div>
    );
}
