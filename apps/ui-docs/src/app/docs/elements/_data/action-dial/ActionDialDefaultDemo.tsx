"use client";

import { type JSX, useState } from "react";
import { ContrastIcon, HeartIcon, ShuffleIcon } from "lucide-react";
import { cn } from "linen-ui";

import { URLS } from "@/constants/url.constant";

import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
} from "@/components/ui/action-dial";
import { Image } from "@/components/ui/image";

const pictures = [
    {
        src: `${URLS.IMAGE_URLS.NATURE}/99.webp`,
        alt: "Lights of cars on a highway at dusk",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/135.webp`,
        alt: "Dark water in the evening light",
    },
    {
        src: `${URLS.IMAGE_URLS.NATURE}/124.webp`,
        alt: "Small white flowers",
    },
] as const;

export function ActionDialDefaultDemo(): JSX.Element {
    const [index, setIndex] = useState<0 | 1 | 2>(0);
    const [favorites, setFavorites] = useState<readonly string[]>([]);
    const [isGray, setIsGray] = useState(false);

    const { src, alt } = pictures[index];
    const isFavorite = favorites.includes(src);

    return (
        // The transform keeps the button in this box. Without it, the button
        // stays at an edge of the window.
        <div className="relative h-72 w-full max-w-lg transform-gpu overflow-hidden rounded-xl">
            <Image
                src={src}
                alt={alt}
                className={cn(
                    "size-full transition-[filter] duration-300 motion-reduce:transition-none",
                    isGray && "grayscale",
                )}
                loading="eager"
            />

            <ActionDial offset={16}>
                {/* A light button, which shows on these dark pictures. */}
                <ActionDialTrigger
                    aria-label="Picture actions"
                    className="bg-light text-dark hover:bg-light hover:brightness-95"
                />
                <ActionDialContent aria-label="Picture actions">
                    <ActionDialItem
                        label="Next picture"
                        closeOnSelect={false}
                        onClick={() =>
                            setIndex(index === 0 ? 1 : index === 1 ? 2 : 0)
                        }
                    >
                        <ShuffleIcon className="size-4" aria-hidden="true" />
                    </ActionDialItem>
                    <ActionDialItem
                        label={
                            isFavorite
                                ? "Remove from favorites"
                                : "Add to favorites"
                        }
                        closeOnSelect={false}
                        onClick={() =>
                            setFavorites(
                                isFavorite
                                    ? favorites.filter((one) => one !== src)
                                    : [...favorites, src],
                            )
                        }
                    >
                        <HeartIcon
                            className={cn(
                                "size-4",
                                isFavorite && "fill-current text-danger-dark",
                            )}
                            aria-hidden="true"
                        />
                    </ActionDialItem>
                    <ActionDialItem
                        label={isGray ? "Show in color" : "Show in gray"}
                        closeOnSelect={false}
                        onClick={() => setIsGray(!isGray)}
                    >
                        <ContrastIcon className="size-4" aria-hidden="true" />
                    </ActionDialItem>
                </ActionDialContent>
            </ActionDial>
        </div>
    );
}
