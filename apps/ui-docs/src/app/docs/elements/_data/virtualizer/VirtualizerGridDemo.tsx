"use client";

import type { JSX } from "react";

import { Virtualizer } from "@/components/ui/virtualizer";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { id: 44, alt: "A field of ripe rice" },
    { id: 29, alt: "White quince blossom" },
    { id: 46, alt: "Red maple trees in a forest" },
    { id: 35, alt: "Bee on a white flower" },
    { id: 39, alt: "A white rose in the morning light" },
    { id: 7, alt: "A red rose among dark leaves" },
    { id: 143, alt: "White petals above pink ones" },
    { id: 53, alt: "Green moss on the forest floor" },
    { id: 43, alt: "A young plant in the evening sun" },
    { id: 121, alt: "Small pink flowers in soft light" },
    { id: 103, alt: "Piano keys" },
];

const COUNT = 1000;
const COLUMNS = 3;

export function VirtualizerGridDemo(): JSX.Element {
    return (
        <div className="h-80 w-full max-w-lg">
            <Virtualizer
                count={Math.ceil(COUNT / COLUMNS)}
                itemSize={104}
                aria-label="Pictures"
                className="rounded-xl"
            >
                {(row) => (
                    <div className="grid h-full grid-cols-3 gap-4 pb-4">
                        {Array.from(
                            // The last row can be shorter.
                            {
                                length: Math.min(
                                    COLUMNS,
                                    COUNT - row * COLUMNS,
                                ),
                            },
                            (_, column) => {
                                const index = row * COLUMNS + column;
                                const picture =
                                    PICTURES[index % PICTURES.length];
                                return (
                                    <div
                                        key={column}
                                        className="relative min-h-0 overflow-hidden rounded-md bg-muted-accent"
                                    >
                                        <img
                                            src={`${URLS.IMAGE_URLS.NATURE}/${picture?.id}.webp`}
                                            alt={picture?.alt}
                                            className="size-full object-cover"
                                        />
                                        <span className="absolute start-1.5 bottom-1.5 rounded-full bg-light px-2 text-xs text-dark tabular-nums">
                                            {index + 1}
                                        </span>
                                    </div>
                                );
                            },
                        )}
                    </div>
                )}
            </Virtualizer>
        </div>
    );
}
