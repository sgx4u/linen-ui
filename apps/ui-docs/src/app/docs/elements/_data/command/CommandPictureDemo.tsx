"use client";

import { type JSX, useState } from "react";
import { ImageIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Image } from "@/components/ui/image";

const PICTURES = [
    { id: 66, name: "Peaks above the clouds", words: ["mountain", "sunrise"] },
    { id: 29, name: "White quince blossom", words: ["flower", "spring"] },
    { id: 55, name: "House by the lake", words: ["water", "evening"] },
    { id: 127, name: "Leaves with raindrops", words: ["green", "wet"] },
    { id: 46, name: "Red maple forest", words: ["trees", "autumn"] },
    { id: 6, name: "Red flower at night", words: ["rose", "dark"] },
];

export function CommandPictureDemo(): JSX.Element {
    const [cover, setCover] = useState<(typeof PICTURES)[number] | undefined>(
        PICTURES[0],
    );

    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 tablet:grid-cols-2">
            <Command
                className="border"
                onSelect={({ value }) => {
                    setCover(PICTURES.find(({ name }) => name === value));
                }}
            >
                <CommandInput
                    aria-label="Search the pictures"
                    placeholder="Try flower or lake..."
                />
                <CommandList aria-label="Pictures" className="h-64">
                    <CommandEmpty>
                        <ImageIcon className="mx-auto mb-1.5 size-6" />
                        No picture has this word.
                    </CommandEmpty>
                    {PICTURES.map(({ id, name, words }) => (
                        <CommandItem key={id} value={name} keywords={words}>
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                alt=""
                                className="h-9 w-12 shrink-0 rounded-[calc(var(--radius-md)/2)] object-cover"
                            />
                            <span className="min-w-0 truncate">{name}</span>
                        </CommandItem>
                    ))}
                </CommandList>
            </Command>
            {cover && (
                <AspectRatio
                    ratio="video"
                    className="self-stretch rounded-xl tablet:aspect-auto"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/${cover.id}.webp`}
                        alt={cover.name}
                    />
                </AspectRatio>
            )}
        </div>
    );
}
