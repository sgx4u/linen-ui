"use client";

import { type JSX, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
} from "@/components/ui/carousel";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";

const pictures = [
    { name: "133", alt: "Pink clouds" },
    { name: "54", alt: "A lit house across a dark lake" },
    { name: "150", alt: "A red flower in a green hedge" },
    { name: "2", alt: "Waves of yellow and green" },
    { name: "79", alt: "A drawing of planets around a blue star" },
    { name: "64", alt: "A distant galaxy in a dark sky" },
];

export function CarouselSlidesToScrollDemo(): JSX.Element {
    const [index, setIndex] = useState(0);
    const last = pictures.length - 2;

    return (
        <Carousel
            label="Two pictures a step"
            count={pictures.length}
            perView={2}
            index={index}
            onIndexChange={setIndex}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio ratio="square" className="rounded-xl">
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
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="Previous pictures"
                        focusableWhenDisabled
                        disabled={index === 0}
                        onClick={() => setIndex(Math.max(index - 2, 0))}
                    >
                        <ChevronLeftIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        aria-label="Next pictures"
                        focusableWhenDisabled
                        disabled={index === last}
                        onClick={() => setIndex(Math.min(index + 2, last))}
                    >
                        <ChevronRightIcon
                            className="size-4"
                            aria-hidden="true"
                        />
                    </Button>
                </div>
                <Text variant="small">
                    {index + 1}–{index + 2} of {pictures.length}
                </Text>
            </div>
        </Carousel>
    );
}
