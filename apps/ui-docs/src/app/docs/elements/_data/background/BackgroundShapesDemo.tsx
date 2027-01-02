import type { JSX } from "react";

import {
    Background,
    type BackgroundShapeType,
    type BackgroundTextureType,
} from "@/components/ui/background";

/** Each shape a few times, in colors, sizes and places of its own. */
const BOXES: readonly {
    shape: BackgroundShapeType;
    texture: BackgroundTextureType;
    colors: readonly string[];
    positions: readonly string[];
}[] = [
    {
        shape: "petal",
        texture: "smooth",
        colors: ["bg-tone-7-light", "bg-tone-8-light", "bg-tone-10-light"],
        positions: [
            "right-[2%] -bottom-[12%] h-4/5 w-3/5 -rotate-14",
            "-top-1/4 -left-[14%] h-3/5 w-1/2",
            "-right-[12%] -bottom-1/4 h-3/5 w-1/3",
        ],
    },
    {
        shape: "streak",
        texture: "brushed",
        colors: ["bg-tone-8-light", "bg-tone-7-light", "bg-tone-9-light"],
        positions: [
            "top-[22%] -right-1/5 h-1/5 w-[95%] -rotate-24",
            "-right-1/4 -bottom-[6%] h-1/5 w-3/4 -rotate-24",
            "-top-[8%] -left-1/5 h-1/5 w-3/5 -rotate-24",
        ],
    },
    {
        shape: "blob",
        texture: "grain",
        colors: ["bg-tone-9-light", "bg-tone-2-light", "bg-tone-10-light"],
        positions: [
            "-top-1/4 -right-[5%] h-full w-1/2",
            "-bottom-1/2 -left-[10%] h-full w-3/5 rotate-45",
            "-right-[10%] -bottom-1/3 h-3/4 w-2/5 -rotate-45",
        ],
    },
    {
        shape: "crescent",
        texture: "smooth",
        colors: ["bg-tone-10-light", "bg-tone-1-light", "bg-tone-9-light"],
        positions: [
            "-right-[5%] -bottom-1/4 h-[130%] w-4/5",
            "-top-1/3 -left-[15%] h-[120%] w-3/5 rotate-180",
            "-right-1/4 -bottom-1/2 h-[110%] w-3/5",
        ],
    },
    {
        shape: "ring",
        texture: "dots",
        colors: ["bg-tone-2-light", "bg-tone-3-light", "bg-tone-10-light"],
        positions: [
            "-top-1/3 -right-[12%] h-[105%] w-3/5",
            "-bottom-1/2 -left-[15%] h-4/5 w-2/5",
            "-right-[12%] -bottom-1/2 h-3/5 w-1/3",
        ],
    },
    {
        shape: "arch",
        texture: "watercolor",
        colors: ["bg-tone-1-light", "bg-tone-2-light", "bg-tone-4-light"],
        positions: [
            "-right-[4%] -bottom-1/4 h-[95%] w-3/5",
            "-top-1/3 -left-[12%] h-3/5 w-2/5 rotate-180",
            "right-2/5 -bottom-1/2 h-3/5 w-1/3",
        ],
    },
    {
        shape: "wave",
        texture: "lines",
        colors: ["bg-tone-3-light", "bg-tone-2-light", "bg-tone-5-light"],
        positions: [
            "-top-1/4 -left-[5%] h-1/2 w-[110%]",
            "-bottom-1/4 -left-[5%] h-1/2 w-[110%]",
            "-top-1/3 -right-1/5 h-2/5 w-3/5",
        ],
    },
    {
        shape: "wedge",
        texture: "grain",
        colors: ["bg-tone-4-light", "bg-tone-1-light", "bg-tone-6-light"],
        positions: [
            "-right-[5%] -bottom-[10%] h-[110%] w-3/5",
            "-top-[10%] -left-[5%] h-3/5 w-2/5 rotate-180",
            "-right-[8%] -bottom-1/4 h-1/2 w-2/5",
        ],
    },
    {
        shape: "star",
        texture: "smooth",
        colors: ["bg-tone-5-light", "bg-tone-3-light", "bg-tone-6-light"],
        positions: [
            "-top-1/5 -right-[6%] h-[115%] w-1/2",
            "-bottom-1/2 -left-1/5 h-4/5 w-2/5 rotate-45",
            "-right-[12%] -bottom-1/3 h-3/5 w-1/3",
        ],
    },
    {
        shape: "hourglass",
        texture: "watercolor",
        colors: ["bg-tone-6-light", "bg-tone-7-light", "bg-tone-8-light"],
        positions: [
            "-top-[8%] right-[8%] h-[115%] w-[30%] rotate-30",
            "-bottom-1/4 -left-[10%] h-3/5 w-1/4 -rotate-24",
            "-top-1/4 -right-[4%] h-1/2 w-1/4",
        ],
    },
];

export function BackgroundShapesDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-2 gap-4">
            {BOXES.map(({ shape, texture, colors, positions }) => (
                <div
                    key={shape}
                    className="relative flex h-40 items-end overflow-hidden rounded-xl border p-4 mobile:h-60 mobile:p-6"
                >
                    <Background
                        variant="static"
                        className="absolute inset-0"
                        texture={texture}
                        colors={colors}
                        itemShapes={[shape]}
                        itemPositions={positions}
                    />
                    <p className="relative text-lg leading-6 font-semibold">
                        {shape}
                    </p>
                </div>
            ))}
        </div>
    );
}
