import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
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
    { name: "20", alt: "A pink hellebore in bloom" },
    { name: "49", alt: "Green maple leaves against the light" },
    { name: "84", alt: "Bright soap colors" },
    { name: "57", alt: "Path under red trees" },
    { name: "76", alt: "A small white speaker on a wooden table" },
];

export function CarouselReverseDemo(): JSX.Element {
    return (
        <Carousel
            label="Right to left"
            count={pictures.length}
            dir="rtl"
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture, position) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio
                            ratio="video"
                            className="relative rounded-xl"
                        >
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                                alt={picture.alt}
                            />
                            <Badge
                                size="2xl"
                                className="absolute inset-0 m-auto size-fit bg-light text-base text-dark"
                            >
                                {position + 1}
                            </Badge>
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
