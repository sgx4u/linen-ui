import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselThumbnails,
} from "@/components/ui/carousel";
import { Image } from "@/components/ui/image";

const pictures = [
    { name: "144", alt: "Round brown fruit among green leaves" },
    { name: "13", alt: "A green plant with drops of water" },
    { name: "50", alt: "Blue berries on a juniper branch" },
    { name: "108", alt: "A red candle in the dark" },
    { name: "70", alt: "Tall buildings above the clouds" },
    { name: "140", alt: "Opening white flower" },
    { name: "80", alt: "A drawing of a moon above snowy peaks" },
    { name: "14", alt: "Green ivy" },
    { name: "59", alt: "Long blades of grass with drops of rain" },
    { name: "10", alt: "Fog over a pine forest" },
];

export function CarouselThumbnailsDemo(): JSX.Element {
    return (
        <Carousel
            label="Pictures with thumbnails"
            count={pictures.length}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {pictures.map((picture) => (
                    <CarouselItem key={picture.name}>
                        <AspectRatio ratio="video" className="rounded-xl">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                                alt={picture.alt}
                            />
                        </AspectRatio>
                    </CarouselItem>
                ))}
            </CarouselContent>

            <CarouselThumbnails
                thumbnails={pictures.map((picture) => (
                    <Image
                        key={picture.name}
                        src={`${URLS.IMAGE_URLS.NATURE}/${picture.name}.webp`}
                        alt=""
                        className="size-full"
                    />
                ))}
            />
        </Carousel>
    );
}
