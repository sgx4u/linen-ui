import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { Reveal } from "@/components/ui/reveal";
import { ScrollArea } from "@/components/ui/scroll-area";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    [45, "Morning at the pier"],
    [81, "Deer by the lake"],
    [11, "The ridge at dusk"],
    [63, "Night"],
] as const;

export function RevealRepeatDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <ScrollArea
                label="A day by the lake"
                className="h-80 rounded-xl border"
            >
                <div className="space-y-4 p-6">
                    {PICTURES.map(([number, caption]) => (
                        <Reveal key={number} effect="zoom" once={false}>
                            <figure className="relative overflow-hidden rounded-md">
                                <Image
                                    src={`${URLS.IMAGE_URLS.NATURE}/${number}.webp`}
                                    alt=""
                                    className="aspect-video w-full object-cover"
                                />
                                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pt-10 text-sm font-medium text-light">
                                    {caption}
                                </figcaption>
                            </figure>
                        </Reveal>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
