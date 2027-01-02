"use client";

import { type JSX, useState } from "react";
import { CheckIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    SelectionArea,
    SelectionAreaItem,
} from "@/components/ui/selection-area";

const PICTURES = [
    { id: "29", alt: "White quince blossom" },
    { id: "76", alt: "A small white speaker on a wooden table" },
    { id: "105", alt: "Fireworks over a city at night" },
    { id: "147", alt: "Dry red petals in the sun" },
    { id: "119", alt: "A small blue hydrangea" },
    { id: "138", alt: "White flowers that cover a wall" },
];

export function SelectionAreaPicturesDemo(): JSX.Element {
    const [picked, setPicked] = useState<readonly string[]>(["76", "147"]);

    return (
        <SelectionArea
            label="Pictures for the home page"
            className="grid w-full max-w-lg grid-cols-2 gap-4 p-6 tablet:grid-cols-3"
            picked={picked}
            onPickedChange={setPicked}
        >
            {PICTURES.map(({ id, alt }) => (
                <SelectionAreaItem
                    key={id}
                    id={id}
                    className="group relative cursor-pointer overflow-hidden p-0 aria-selected:ring-2 aria-selected:ring-primary"
                >
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                        alt={alt}
                        loading="lazy"
                        draggable={false}
                        className="aspect-4/3 w-full object-cover transition-opacity group-hover:opacity-90 motion-reduce:transition-none"
                    />
                    <span
                        className="absolute inset-e-2 top-2 hidden size-5 items-center justify-center rounded-full bg-light text-dark group-aria-selected:flex"
                        aria-hidden="true"
                    >
                        <CheckIcon className="size-3" />
                    </span>
                </SelectionAreaItem>
            ))}
        </SelectionArea>
    );
}
