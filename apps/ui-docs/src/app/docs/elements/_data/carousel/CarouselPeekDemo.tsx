import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "38", alt: "Many small violet roses" },
    { name: "100", alt: "Stacked containers in a port" },
    { name: "67", alt: "Bridge by day and night" },
    { name: "95", alt: "Dark office towers seen from below" },
    { name: "48", alt: "Tiny maple seedlings on moss" },
];

export function CarouselPeekDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures with a look at the next one"
            count={pictures.length}
            perView={1.25}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio ratio="wide" className="rounded-xl">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                                alt={picture.alt}
                            />
                        </AspectRatio>
                    </CarouselItem>
                ))}
            </CarouselContent>

            <div className="mbs-3 flex items-center justify-between">
                <div className="flex gap-2">
                    <CarouselPrevious className="m-0" />
                    <CarouselNext className="m-0" />
                </div>
                <CarouselDots className="pt-0" />
            </div>
        </Carousel>
    );
}
