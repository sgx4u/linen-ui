import type { JSX } from "react";

import {
    Background,
    type BackgroundPropsType,
} from "@/components/ui/background";

const BOXES: readonly { title: string; props: BackgroundPropsType }[] = [
    {
        title: "Deep sea",
        props: {
            variant: "animated",
            effect: "ribbon",
            speed: 0.6,
            colors: ["bg-tone-1", "bg-tone-2", "bg-tone-3"],
        },
    },
    {
        title: "Ember",
        props: {
            variant: "animated",
            effect: "silk",
            texture: "grain",
            speed: 1.5,
            colors: ["bg-tone-7", "bg-tone-8", "bg-tone-6"],
        },
    },
    {
        title: "Spring",
        props: {
            variant: "animated",
            effect: "mesh",
            texture: "dots",
            speed: 2,
            colors: ["bg-tone-4", "bg-tone-5", "bg-tone-1"],
        },
    },
    {
        title: "Dusk",
        props: {
            variant: "animated",
            effect: "waves",
            texture: "grain",
            colors: ["bg-tone-10", "bg-tone-9"],
        },
    },
    {
        title: "Northern lights",
        props: {
            variant: "static",
            texture: "smooth",
            colors: ["bg-tone-3-light", "bg-tone-2-light", "bg-tone-10-light"],
            itemPositions: [
                "-top-1/4 -left-[10%]",
                "-right-1/4 top-1/4",
                "-bottom-1/3 left-1/5",
            ],
            // A wave, a wedge and a leaf.
            itemShapes: [
                "h-3/5 w-[90%] -rotate-12 rounded-[100%_0_100%_0]",
                "h-3/4 w-3/5 [clip-path:polygon(100%_0,100%_100%,0_70%)]",
                "h-3/5 w-1/2 rotate-24 rounded-[0_100%_0_100%]",
            ],
        },
    },
    {
        title: "First light",
        props: {
            variant: "static",
            texture: "grain",
            colors: ["bg-tone-9-light", "bg-tone-10-light", "bg-tone-7-light"],
            itemPositions: [
                "-top-1/3 -right-1/5",
                "-bottom-1/4 -left-1/4",
                "-right-[10%] -bottom-1/3",
            ],
            // A tall oval, a slope and a low bow.
            itemShapes: [
                "h-full w-1/2 rotate-30 rounded-full",
                "h-3/4 w-3/5 [clip-path:polygon(0_0,100%_100%,0_100%)]",
                "h-3/5 w-4/5 rounded-t-full",
            ],
        },
    },
];

export function BackgroundCustomDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-1 gap-4 tablet:grid-cols-2">
            {BOXES.map(({ title, props }) => (
                <div
                    key={title}
                    className="relative flex h-72 items-end overflow-hidden rounded-xl border p-6"
                >
                    <Background {...props} className="absolute inset-0" />
                    <p className="relative text-lg leading-6 font-semibold">
                        {title}
                    </p>
                </div>
            ))}
        </div>
    );
}
