import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { ScrollHint } from "@/components/ui/scroll-hint";

const PICTURES = [
    { id: 67, alt: "A bridge in a city, half by day and half by night" },
    { id: 6, alt: "A small red flower in the dark" },
    { id: 64, alt: "A distant galaxy in a dark sky" },
    { id: 129, alt: "Red berries among brown leaves" },
    { id: 33, alt: "Pink apple blossom from close by" },
    { id: 70, alt: "City in the clouds" },
    { id: 3, alt: "A deer with glowing antlers in a dark forest" },
    { id: 2, alt: "Waves of yellow and green" },
    { id: 41, alt: "Wet fern" },
];

export function ScrollHintBothDemo(): JSX.Element {
    return (
        <ScrollHint
            label="Background pictures"
            orientation="both"
            className="h-64 w-full max-w-md rounded-xl border"
        >
            <div className="grid w-max grid-cols-3 gap-2 p-2">
                {PICTURES.map(({ id, alt }) => (
                    <img
                        key={id}
                        src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                        alt={alt}
                        loading="lazy"
                        className="aspect-video w-52 rounded-md object-cover"
                    />
                ))}
            </div>
        </ScrollHint>
    );
}
