import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Gallery, GalleryItem } from "@/components/ui/gallery";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/147.webp`,
        alt: "Dry red petals in the sun",
        caption: "Dry red petals",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/19.webp`,
        alt: "Golden autumn leaves on a dark branch",
        caption: "Golden autumn leaves",
        shape: "[&_img]:aspect-3/4",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/119.webp`,
        alt: "Blue hydrangea",
        caption: "Blue hydrangea",
        shape: "[&_img]:aspect-square",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/58.webp`,
        alt: "A path through an autumn forest",
        caption: "Autumn path",
        shape: "[&_img]:aspect-4/5",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/40.webp`,
        alt: "A seedling on a mossy hill",
        caption: "Seedling on a mossy hill",
        shape: "[&_img]:aspect-4/3",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/139.webp`,
        alt: "White flowers in front of the sun",
        caption: "White flowers in the sun",
        shape: "[&_img]:aspect-4/3",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/142.webp`,
        alt: "Bright pink flowers in the sun",
        caption: "Bright pink flowers",
        shape: "[&_img]:aspect-square",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/3.webp`,
        alt: "Glowing deer",
        caption: "Glowing deer",
        shape: "[&_img]:aspect-3/4",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/21.webp`,
        alt: "A pink trumpet flower with drops of rain",
        caption: "Pink trumpet flower",
    },
];

export function GalleryMasonryDemo(): JSX.Element {
    return (
        <Gallery
            label="Nature at different heights"
            pictures={pictures}
            layout="masonry"
            className="max-w-3xl columns-2 tablet:columns-3"
        >
            {pictures.map((picture, index) => (
                <GalleryItem
                    key={picture.src}
                    index={index}
                    className={picture.shape}
                />
            ))}
        </Gallery>
    );
}
