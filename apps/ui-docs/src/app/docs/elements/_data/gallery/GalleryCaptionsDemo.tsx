import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Gallery, GalleryItem } from "@/components/ui/gallery";
import { Image } from "@/components/ui/image";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/132.webp`,
        alt: "The sun above a sea of clouds",
        caption: "Morning",
        text: "A calm cover for a welcome page",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/50.webp`,
        alt: "Blue berries on a juniper branch",
        caption: "Close up",
        text: "Small details, for a guide",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/63.webp`,
        alt: "A dark planet with bright rings",
        caption: "Far away",
        text: "A dark page with one bright spot",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/12.webp`,
        alt: "Round green leaves",
        caption: "Quiet green",
        text: "Leaves room for words on top",
    },
];

export function GalleryCaptionsDemo(): JSX.Element {
    return (
        <Gallery
            label="Covers for your pages"
            pictures={pictures}
            className="max-w-3xl grid-cols-1 tablet:grid-cols-2 [&_img]:aspect-video"
        >
            {pictures.map(({ src, caption, text }, index) => (
                <GalleryItem
                    key={src}
                    index={index}
                    className="relative text-start"
                >
                    <Image src={src} alt="" />
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-4 pbs-12 text-light">
                        <span className="block text-sm font-semibold">
                            {caption}
                        </span>
                        <span className="block text-sm">{text}</span>
                    </span>
                </GalleryItem>
            ))}
        </Gallery>
    );
}
