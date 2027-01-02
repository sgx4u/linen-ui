import type { JSX } from "react";
import NextLink from "next/link";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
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
import { Text } from "@/components/ui/text";

const banners = [
    {
        picture: "42",
        title: "Start a project",
        text: "Add linen-ui with one command.",
        action: "Install the library",
        href: "/docs/installation",
    },
    {
        picture: "141",
        title: "Make it your own",
        text: "Change the colors, corners and fonts in one file.",
        action: "Read about styling",
        href: "/docs/styling",
    },
    {
        picture: "105",
        title: "See what is new",
        text: "Every change of each release, in one list.",
        action: "Open the releases",
        href: "/docs/releases",
    },
];

export function CarouselAutoplayDemo(): JSX.Element {
    return (
        <Carousel
            label="What to do next"
            count={banners.length}
            loop
            autoPlay={4000}
            className="w-full max-w-xl"
        >
            <CarouselContent>
                {banners.map((banner) => (
                    <CarouselItem key={banner.title}>
                        <div className="relative flex h-72 items-end overflow-hidden rounded-xl">
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${banner.picture}.webp`}
                                alt=""
                                className="absolute inset-0 size-full"
                            />
                            <div className="relative flex w-full flex-col items-start gap-3 bg-linear-to-t from-dark via-overlay to-transparent p-6 pt-20 text-light">
                                <div>
                                    <Text variant="subtitle">
                                        {banner.title}
                                    </Text>
                                    <Text className="text-sm">
                                        {banner.text}
                                    </Text>
                                </div>
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-light text-dark hover:bg-light hover:brightness-95"
                                >
                                    <NextLink href={banner.href}>
                                        {banner.action}
                                    </NextLink>
                                </Button>
                            </div>
                        </div>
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
