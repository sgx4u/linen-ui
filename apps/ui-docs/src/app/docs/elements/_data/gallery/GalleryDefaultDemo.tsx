import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Gallery, GalleryItem } from "@/components/ui/gallery";
import { Image } from "@/components/ui/image";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/121.webp`,
        alt: "Small pink flowers in soft light",
        caption: "Small pink flowers",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/38.webp`,
        alt: "Many small violet roses",
        caption: "Violet roses",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/150.webp`,
        alt: "A red flower in a green hedge",
        caption: "Red flower in a hedge",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/55.webp`,
        alt: "A lit house by a lake in the evening",
        caption: "House by the lake",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/46.webp`,
        alt: "Red maple forest",
        caption: "Red maple forest",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/48.webp`,
        alt: "Tiny maple seedlings on moss",
        caption: "Maple seedlings",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/44.webp`,
        alt: "Rice field",
        caption: "Rice field",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/47.webp`,
        alt: "A palm tree by the sea at sunset",
        caption: "Palm tree at sunset",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/133.webp`,
        alt: "Pink clouds in a violet sky",
        caption: "Pink clouds",
    },
];

/** How many pictures show on the page. The others wait in the large view. */
const SHOWN = 5;

export function GalleryDefaultDemo(): JSX.Element {
    const rest = pictures.length - SHOWN;

    return (
        // The first picture takes the place of four.
        <Gallery
            label="Nature"
            pictures={pictures}
            className="max-w-3xl grid-cols-2 tablet:grid-cols-4 [&>li:first-child]:col-span-2 [&>li:first-child]:row-span-2"
        >
            {pictures.slice(0, SHOWN).map((picture, index) =>
                index === SHOWN - 1 ? (
                    <GalleryItem
                        key={picture.src}
                        index={index}
                        className="relative"
                        aria-label={`${picture.alt}, and ${rest} more pictures`}
                    >
                        <Image src={picture.src} alt="" />
                        <span className="absolute inset-0 flex items-center justify-center bg-overlay text-2xl font-semibold text-light">
                            +{rest}
                        </span>
                    </GalleryItem>
                ) : (
                    <GalleryItem key={picture.src} index={index} />
                ),
            )}
        </Gallery>
    );
}
