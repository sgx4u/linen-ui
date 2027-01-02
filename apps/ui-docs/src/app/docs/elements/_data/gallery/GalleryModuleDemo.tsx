import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { GalleryModule } from "@/components/ui/gallery-module";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/120.webp`,
        alt: "A purple hydrangea from close by",
        caption: "Purple hydrangea",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/17.webp`,
        alt: "Dark green leaves",
        caption: "Dark green leaves",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/41.webp`,
        alt: "Wet fern leaves on a mossy tree",
        caption: "Wet fern",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/141.webp`,
        alt: "Orange zinnias in the dark",
        caption: "Orange zinnias",
    },
];

export function GalleryModuleDemo(): JSX.Element {
    return (
        <GalleryModule
            label="From the garden"
            pictures={pictures}
            className="max-w-3xl grid-cols-2 tablet:grid-cols-4"
        />
    );
}
