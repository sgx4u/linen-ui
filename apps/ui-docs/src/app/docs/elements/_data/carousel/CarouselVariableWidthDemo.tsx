import type { JSX } from "react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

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
    { name: "4", alt: "A metal music note on sheet music", width: "w-32" },
    { name: "28", alt: "A butterfly on orange marigolds", width: "w-72" },
    { name: "131", alt: "City lights through a wet window", width: "w-40" },
    { name: "83", alt: "A red heart made of small squares", width: "w-64" },
    { name: "63", alt: "A dark planet with bright rings", width: "w-36" },
    { name: "25", alt: "Red canna lily", width: "w-80" },
];

export function CarouselVariableWidthDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures of any width"
            count={pictures.length}
            perView={3}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture) => (
                    <CarouselItem
                        key={picture.name}
                        style={{ flexBasis: "auto" }}
                    >
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                            alt={picture.alt}
                            className={cn("h-48 rounded-xl", picture.width)}
                        />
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
