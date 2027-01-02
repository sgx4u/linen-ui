"use client";

import { type JSX, useState } from "react";
import { ImagesIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { LightboxModule } from "@/components/ui/gallery-module";
import { Image } from "@/components/ui/image";
import { cn } from "linen-ui";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/27.webp`,
        alt: "A green bud about to open",
        caption: "It starts small",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/29.webp`,
        alt: "White quince blossom on a branch",
        caption: "Then it opens",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/37.webp`,
        alt: "A dark red rose with small buds",
        caption: "In full bloom",
    },
];

/** Where each picture of the pile lies, the first on top. */
const PILE = [
    "z-2 group-hover:-translate-y-1",
    "z-1 translate-x-8 rotate-6 group-hover:translate-x-14 group-hover:rotate-12",
    "-translate-x-8 -rotate-6 group-hover:-translate-x-14 group-hover:-rotate-12",
];

const cardClasses = "absolute inset-0 size-full rounded-xl object-cover shadow-md transition-transform duration-300 motion-reduce:transition-none";

export function GalleryLightboxDemo(): JSX.Element {
    const [index, setIndex] = useState<number | null>(null);

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                className="group flex cursor-pointer flex-col items-center gap-8 rounded-xl px-4 py-4 mobile:px-16"
                onClick={() => setIndex(0)}
            >
                <span className="relative block h-32 w-44 mobile:h-36 mobile:w-52">
                    {pictures.map(({ src }, position) => (
                        <Image
                            key={src}
                            src={src}
                            alt=""
                            className={cn(cardClasses, PILE[position])}
                        />
                    ))}
                </span>
                <span className="flex items-center gap-1.5 text-sm font-medium">
                    <ImagesIcon
                        className="size-4 shrink-0"
                        aria-hidden="true"
                    />
                    Open the album, {pictures.length} pictures
                </span>
            </button>
            <LightboxModule
                label="A flower opens"
                pictures={pictures}
                index={index}
                onIndexChange={setIndex}
            />
        </>
    );
}
