import type { JSX } from "react";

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
    { name: "93", alt: "The top of a tall tower on white" },
    { name: "19", alt: "Golden autumn leaves on a dark branch" },
    { name: "138", alt: "White flowers that cover a wall" },
    { name: "104", alt: "The strings of a guitar" },
];

export function CarouselVerticalDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures from top to bottom"
            count={pictures.length}
            orientation="vertical"
            className="flex w-full max-w-lg items-center gap-3"
        >
            <CarouselContent className="h-64 flex-1">
                {pictures.map((picture) => (
                    <CarouselItem key={picture.name}>
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                            alt={picture.alt}
                            className="size-full rounded-xl"
                        />
                    </CarouselItem>
                ))}
            </CarouselContent>

            <div className="flex flex-col items-center gap-2">
                <CarouselPrevious className="m-0" />
                <CarouselDots className="flex-col pt-0" />
                <CarouselNext className="m-0" />
            </div>
        </Carousel>
    );
}
