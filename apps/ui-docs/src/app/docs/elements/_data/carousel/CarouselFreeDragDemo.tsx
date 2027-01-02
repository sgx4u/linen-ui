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
    { name: "101", alt: "Fruit and vegetables at a market" },
    { name: "82", alt: "Castle at sunset" },
    { name: "8", alt: "White and red roses" },
    { name: "119", alt: "A small blue hydrangea" },
    { name: "85", alt: "White columns and balls in a white room" },
    { name: "1", alt: "Purple and gold swirls of paint" },
    { name: "7", alt: "A red rose among dark leaves" },
];

export function CarouselFreeDragDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures to drag"
            count={pictures.length}
            perView={2.5}
            className="w-full max-w-xl"
        >
            <CarouselContent className="snap-none">
                {pictures.map((picture) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio ratio="portrait" className="rounded-xl">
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
