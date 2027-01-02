import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { ScrollArea } from "@/components/ui/scroll-area";

const PICTURES = [
    {
        id: 9,
        name: "Meadow flowers",
        alt: "Small purple flowers in tall grass",
    },
    {
        id: 109,
        name: "Golden lantern",
        alt: "A golden lantern with a warm light",
    },
    {
        id: 120,
        name: "Purple hydrangea",
        alt: "A purple hydrangea from close by",
    },
    { id: 93, name: "Tower in white", alt: "The top of a tall tower on white" },
    { id: 17, name: "Dark green leaves", alt: "Small dark green leaves" },
];

export function ScrollAreaHorizontalDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md overflow-hidden rounded-xl border">
            <ScrollArea
                label="Background pictures"
                orientation="horizontal"
                className="p-2"
            >
                <div className="flex w-max gap-2">
                    {PICTURES.map(({ id, name, alt }) => (
                        <figure key={id} className="w-44 space-y-1.5">
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                alt={alt}
                                loading="lazy"
                                className="aspect-video w-full rounded-md object-cover"
                            />
                            <figcaption className="px-1 text-sm">
                                {name}
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
