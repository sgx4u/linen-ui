"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { Slider } from "@/components/ui/slider";
import { SmoothScroll } from "@/components/ui/smooth-scroll";

const pictures = [
    { file: 97, alt: "A small cafe with bar stools" },
    { file: 133, alt: "Pink clouds" },
    { file: 89, alt: "A hall filled with small lights" },
    { file: 104, alt: "The strings of a guitar" },
    { file: 106, alt: "A bridge tower above the fog" },
    { file: 75, alt: "A painted woman among red flowers" },
    { file: 82, alt: "A drawing of a castle at sunset" },
    { file: 134, alt: "Soft waves at sunset" },
    { file: 116, alt: "An hourglass on pebbles" },
    { file: 146, alt: "Sun behind a tree" },
];

export function SmoothScrollMomentumDemo(): JSX.Element {
    const [momentum, setMomentum] = useState(0.7);
    const lists = [
        { name: "Browser", momentum: 0 },
        { name: "Smooth", momentum },
    ];

    return (
        <div className="w-full max-w-xl space-y-6">
            <div className="space-y-1.5">
                <div
                    className="flex justify-between text-sm"
                    aria-hidden="true"
                >
                    <span className="font-medium">Momentum</span>
                    <span className="text-muted-foreground tabular-nums">
                        {momentum}
                    </span>
                </div>
                <Slider
                    label="Momentum"
                    labelHidden
                    min={0.1}
                    max={1}
                    step={0.1}
                    value={momentum}
                    defaultValue={0.7}
                    resetOnDoubleClick
                    onValueChange={(value) => setMomentum(value as number)}
                />
            </div>
            <div className="grid grid-cols-2 gap-4">
                {lists.map((list) => (
                    <div key={list.name} className="space-y-1.5">
                        <p className="text-sm font-medium">
                            {list.name}{" "}
                            <span className="font-normal text-muted-foreground tabular-nums">
                                {list.momentum}
                            </span>
                        </p>
                        <SmoothScroll
                            role="region"
                            aria-label={`${list.name} pictures`}
                            tabIndex={0}
                            momentum={list.momentum}
                            className="h-80 scrollbar-thin space-y-2 overflow-y-auto overscroll-contain rounded-xl border p-2"
                        >
                            {pictures.map(({ file, alt }) => (
                                <img
                                    key={file}
                                    src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                                    alt={alt}
                                    className="aspect-video w-full rounded-md object-cover"
                                />
                            ))}
                        </SmoothScroll>
                    </div>
                ))}
            </div>
        </div>
    );
}
