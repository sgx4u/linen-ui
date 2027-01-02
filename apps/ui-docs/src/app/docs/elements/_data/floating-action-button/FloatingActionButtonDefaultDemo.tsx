"use client";

import { type JSX, useState } from "react";
import { PlusIcon, RotateCcwIcon } from "lucide-react";

import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { Image } from "@/components/ui/image";
import { ScrollArea } from "@/components/ui/scroll-area";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { name: "Blue ribbon", file: "78.webp" },
    { name: "Yellow and green waves", file: "2.webp" },
    { name: "Red berries", file: "129.webp" },
    { name: "Piano keys", file: "103.webp" },
    { name: "Tower in the mist", file: "94.webp" },
    { name: "Sprout on moss", file: "51.webp" },
    { name: "Meadow flowers", file: "9.webp" },
    { name: "Painted portrait", file: "75.webp" },
    { name: "Pink garden roses", file: "34.webp" },
    { name: "White and pink petals", file: "143.webp" },
];

const START = 4;

export function FloatingActionButtonDefaultDemo(): JSX.Element {
    const [count, setCount] = useState(START);
    const isFull = count === PICTURES.length;
    const ButtonIcon = isFull ? RotateCcwIcon : PlusIcon;

    return (
        // The transform keeps the button in this box. Without it, the button
        // stays at an edge of the window.
        <div className="w-full max-w-md transform-gpu overflow-hidden rounded-xl border">
            <div className="flex items-baseline justify-between border-be p-3">
                <p className="text-lg leading-6 font-semibold">
                    Pictures of your page
                </p>
                <p role="status" className="text-sm text-muted-foreground">
                    {count} pictures
                </p>
            </div>
            <ScrollArea label="Pictures" className="h-80">
                <ul className="grid grid-cols-2 gap-4 p-3">
                    {PICTURES.slice(0, count)
                        .reverse()
                        .map(({ name, file }) => (
                            <li key={file}>
                                <Image
                                    src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                                    alt=""
                                    className="aspect-4/3 w-full rounded-md object-cover"
                                />
                                <p className="mbs-1.5 text-sm">{name}</p>
                            </li>
                        ))}
                </ul>
            </ScrollArea>
            <FloatingActionButton
                aria-label={isFull ? "Start again" : "Add a picture"}
                onClick={() => setCount(isFull ? START : count + 1)}
            >
                <ButtonIcon className="size-6" aria-hidden="true" />
            </FloatingActionButton>
        </div>
    );
}
