import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Carousel,
    CarouselContent,
    CarouselDots,
    CarouselItem,
    CarouselNext,
    CarouselPlay,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "15", alt: "A long dark leaf with drops of water" },
    { name: "41", alt: "Wet fern leaves on a mossy tree" },
    { name: "47", alt: "A palm tree by the sea at sunset" },
    { name: "27", alt: "A green bud about to open" },
    { name: "35", alt: "A bee on a white flower" },
];

export function CarouselDefaultDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures of nature"
            count={pictures.length}
            defaultIndex={2}
            loop
            autoPlay={4000}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture, index) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio ratio="video" className="rounded-xl">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                                alt={picture.alt}
                                loading={index === 0 ? "eager" : "lazy"}
                            />
                        </AspectRatio>
                    </CarouselItem>
                ))}
            </CarouselContent>

            <div className="mbs-3 flex items-center justify-between">
                <div className="flex gap-2">
                    <CarouselPrevious className="m-0" />
                    <CarouselNext className="m-0" />
                    <CarouselPlay className="m-0" />
                </div>
                <CarouselDots className="pt-0" />
            </div>
        </Carousel>
    );
}
