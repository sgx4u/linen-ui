import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { CarouselModule } from "@/components/ui/carousel-module";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "122", alt: "A red rose with drops of rain" },
    { name: "17", alt: "Dark green leaves" },
    { name: "33", alt: "Pink apple blossom from close by" },
    { name: "121", alt: "Small pink flowers in soft light" },
    { name: "21", alt: "A pink trumpet flower with drops of rain" },
];

export function CarouselModuleDemo(): JSX.Element {
    return (
        <CarouselModule label="Pictures of nature" className="w-full max-w-xl">
            {pictures.map((picture) => (
                <AspectRatio
                    key={picture.name}
                    ratio="video"
                    className="rounded-xl"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                        alt={picture.alt}
                    />
                </AspectRatio>
            ))}
        </CarouselModule>
    );
}
