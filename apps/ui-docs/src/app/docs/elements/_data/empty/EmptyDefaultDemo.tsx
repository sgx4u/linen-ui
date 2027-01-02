"use client";

import { type JSX, useState } from "react";
import { ImagePlusIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { id: 35, name: "Bee on a white flower" },
    { id: 70, name: "City in the clouds" },
    { id: 139, name: "White flowers in the sun" },
    { id: 24, name: "Candles and blossom" },
    { id: 118, name: "White hydrangeas" },
    { id: 59, name: "Wet green grass" },
];

export function EmptyDefaultDemo(): JSX.Element {
    const [isEmpty, setIsEmpty] = useState(true);

    if (!isEmpty) {
        return (
            <div className="flex min-h-72 w-full max-w-lg flex-col items-center justify-center gap-4">
                <ul className="grid w-full grid-cols-2 gap-4 mobile:grid-cols-3">
                    {PICTURES.map(({ id, name }) => (
                        <li key={id}>
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                alt={name}
                                className="aspect-4/3 w-full rounded-md object-cover"
                            />
                        </li>
                    ))}
                </ul>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEmpty(true)}
                >
                    <Trash2Icon aria-hidden="true" />
                    Empty the album
                </Button>
            </div>
        );
    }

    return (
        <Empty className="min-h-72 justify-center">
            <EmptyIcon className="mbe-3 flex items-end justify-center">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/35.webp`}
                    alt=""
                    className="-me-8 h-20 w-16 -rotate-12 rounded-md border-2 border-background object-cover shadow-md"
                />
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/70.webp`}
                    alt=""
                    className="relative mbe-3 h-24 w-20 rounded-md border-2 border-background object-cover shadow-md"
                />
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/139.webp`}
                    alt=""
                    className="-ms-8 h-20 w-16 rotate-12 rounded-md border-2 border-background object-cover shadow-md"
                />
            </EmptyIcon>
            <EmptyTitle>Your album is empty</EmptyTitle>
            <EmptyDescription className="max-w-xs">
                Add your first pictures to see them here.
            </EmptyDescription>
            <EmptyActions>
                <Button onClick={() => setIsEmpty(false)}>
                    <ImagePlusIcon aria-hidden="true" />
                    Add pictures
                </Button>
                <Button asChild variant="outline">
                    <Link href="/docs/elements/gallery">See the Gallery</Link>
                </Button>
            </EmptyActions>
        </Empty>
    );
}
