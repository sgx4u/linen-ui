import type { JSX } from "react";

import { LiquidHeart } from "@/components/ui/liquid-heart";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { file: 96, alt: "Bright lounge", name: "Bright lounge", liked: true },
    {
        file: 69,
        alt: "Stadium at night",
        name: "Stadium at night",
        liked: false,
    },
];

export function ToggleLiquidHeartDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
            {PICTURES.map(({ file, alt, name, liked }) => (
                <div
                    key={file}
                    className="relative aspect-4/3 overflow-hidden rounded-xl"
                >
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${String(file)}.webp`}
                        alt={alt}
                        className="size-full object-cover"
                    />
                    <LiquidHeart
                        label={`Like the ${name.toLowerCase()} picture`}
                        size="icon-lg"
                        defaultPressed={liked}
                        className="absolute right-2 bottom-2 rounded-full bg-light! text-dark!"
                    />
                </div>
            ))}
        </div>
    );
}
