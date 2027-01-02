import type { JSX } from "react";

import { Background } from "@/components/ui/background";
import { Badge } from "@/components/ui/badge";

import { FLOAT_SHADOW, Plane, Scene } from "../frame";

const EFFECTS = [
    {
        name: "Gradient",
        props: {
            variant: "bg-gradient",
            texture: "grain",
            colors: ["bg-tone-7", "bg-tone-8", "bg-tone-10", "bg-tone-2"],
        },
    },
    {
        name: "Waves",
        props: {
            variant: "pattern",
            pattern: "waves",
            patternSize: "lg",
            colors: ["bg-tone-10"],
        },
    },
    {
        name: "Glow",
        props: { variant: "pulse" },
    },
    {
        name: "Hexagons",
        props: {
            variant: "pattern",
            pattern: "hexagons",
            patternSize: "lg",
            colors: ["bg-tone-2"],
        },
    },
    {
        name: "Shapes",
        props: {
            variant: "static",
            colors: ["bg-tone-7", "bg-tone-6", "bg-tone-8"],
        },
    },
    {
        name: "Crosses",
        props: {
            variant: "pattern",
            pattern: "crosses",
            patternSize: "lg",
            colors: ["bg-tone-8"],
        },
    },
] as const;

export default function BackgroundScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={3}>
            <Plane x={600} y={350} tiltX={14} tiltY={-12} scale={1.2}>
                <div className="grid w-245 grid-cols-3 gap-6">
                    {EFFECTS.map(({ name, props }) => (
                        <div
                            key={name}
                            className={`relative h-72 overflow-hidden rounded-3xl border bg-card ${FLOAT_SHADOW}`}
                        >
                            <Background
                                {...props}
                                className="absolute inset-0"
                            />
                            <Badge
                                size="2xl"
                                className="absolute start-4 top-4 scale-125 bg-light text-dark"
                            >
                                {name}
                            </Badge>
                        </div>
                    ))}
                </div>
            </Plane>
        </Scene>
    );
}
