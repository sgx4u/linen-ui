"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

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
    { name: "136", alt: "A white fingerprint on black" },
    { name: "137", alt: "White bougainvillea in warm light" },
    { name: "68", alt: "A long city street at sunset" },
    { name: "97", alt: "A small cafe with bar stools" },
    { name: "9", alt: "Small purple flowers in tall grass" },
];

export function CarouselScrollEffectDemo(): JSX.Element {
    const [index, setIndex] = useState(0);

    return (
        <Carousel
            label="Pictures that fade"
            count={pictures.length}
            perView={1.4}
            loop
            index={index}
            onIndexChange={setIndex}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture, position) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio
                            ratio="video"
                            className={cn(
                                "rounded-xl transition duration-300 motion-reduce:transition-none",
                                position !== index && "scale-90 opacity-40",
                            )}
                        >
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
