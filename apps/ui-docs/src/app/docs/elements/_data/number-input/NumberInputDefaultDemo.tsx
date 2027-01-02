"use client";

import { type JSX, useState } from "react";

import { Image } from "@/components/ui/image";
import { NumberInput } from "@/components/ui/number-input";
import { URLS } from "@/constants/url.constant";

const pictures = [
    { id: 100, alt: "Stacked containers in a port" },
    { id: 83, alt: "A red heart made of small squares" },
    { id: 53, alt: "Mossy forest floor" },
    { id: 44, alt: "Rice field" },
    { id: 38, alt: "Violet roses" },
    { id: 146, alt: "The low sun behind a tree with thorns" },
    { id: 94, alt: "A tall tower in the mist" },
    { id: 103, alt: "The keys of a piano" },
];

export function NumberInputDefaultDemo(): JSX.Element {
    const [columns, setColumns] = useState<number | null>(4);
    const [gap, setGap] = useState<number | null>(8);

    return (
        <div className="w-full max-w-xl space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <NumberInput
                    label="Columns"
                    controls="split"
                    min={2}
                    max={5}
                    value={columns}
                    onValueChange={setColumns}
                />
                <NumberInput
                    label="Gap in pixels"
                    min={0}
                    max={32}
                    step={4}
                    value={gap}
                    onValueChange={setGap}
                />
            </div>
            <div
                className="grid"
                style={{
                    gridTemplateColumns: `repeat(${columns ?? 4}, minmax(0, 1fr))`,
                    gap: gap ?? 8,
                }}
            >
                {pictures.map(({ id, alt }) => (
                    <Image
                        key={id}
                        src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                        alt={alt}
                        className="aspect-4/3 w-full rounded-md"
                    />
                ))}
            </div>
        </div>
    );
}
