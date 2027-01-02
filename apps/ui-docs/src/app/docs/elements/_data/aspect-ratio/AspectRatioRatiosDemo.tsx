import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";

const ratios = [
    { ratio: "portrait", label: "3:4", pill: "2xl" },
    { ratio: "square", label: "1:1", pill: "xl" },
    { ratio: "video", label: "16:9", pill: "lg" },
    { ratio: "wide", label: "21:9", pill: "md" },
] as const;

export function AspectRatioRatiosDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-3xl grid-cols-2 items-center gap-4 tablet:grid-cols-4">
            {ratios.map(({ ratio, label, pill }) => (
                <AspectRatio
                    key={ratio}
                    ratio={ratio}
                    className="relative rounded-xl"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/44.webp`}
                        alt="A field of ripe rice"
                    />
                    <Badge
                        size={pill}
                        className="absolute inset-0 m-auto size-fit bg-light text-dark"
                    >
                        {label}
                    </Badge>
                </AspectRatio>
            ))}
        </div>
    );
}
