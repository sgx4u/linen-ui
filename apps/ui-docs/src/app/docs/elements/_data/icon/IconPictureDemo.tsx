"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { file: "102.webp", title: "The word minimal on a gray wall" },
    { file: "70.webp", title: "Tall buildings above the clouds" },
    { file: "69.webp", title: "Stadium at night" },
    { file: "126.webp", title: "Dark green leaves covered in raindrops" },
];

export function IconPictureDemo(): JSX.Element {
    const [index, setIndex] = useState(0);
    const [hasTitle, setHasTitle] = useState(true);
    const picture = PICTURES[index] ?? { file: "102.webp", title: "" };

    const move = (step: number): void => {
        setIndex((index + step + PICTURES.length) % PICTURES.length);
    };

    return (
        <div
            role="group"
            aria-label="Pictures"
            className="relative w-full max-w-lg overflow-hidden rounded-xl"
        >
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${picture.file}`}
                alt={picture.title}
                className="aspect-video w-full object-cover"
            />
            <Button
                size="icon-sm"
                aria-label={hasTitle ? "Hide the title" : "Show the title"}
                className="absolute end-3 top-3 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                onClick={() => setHasTitle(!hasTitle)}
            >
                <Icon name={hasTitle ? "eye" : "eye-off"} size="sm" />
            </Button>
            <Button
                size="icon-sm"
                aria-label="Previous picture"
                className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                onClick={() => move(-1)}
            >
                <Icon name="chevron-left" size="sm" />
            </Button>
            <Button
                size="icon-sm"
                aria-label="Next picture"
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                onClick={() => move(1)}
            >
                <Icon name="chevron-right" size="sm" />
            </Button>
            {hasTitle && (
                <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pbs-10 text-sm font-medium text-light">
                    {picture.title}
                </p>
            )}
        </div>
    );
}
