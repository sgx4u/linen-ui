import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

import { Cursor, Panel, Plane, Scene } from "../frame";

const SCORES = [
    { topic: "Design", score: 4.6, x: 260, y: 120, rotate: -8 },
    { topic: "Docs", score: 4.2, x: 945, y: 565, rotate: -8 },
];

export const actions = [
    { type: "hover", target: "[role=radiogroup] input >> nth=3" },
] as const;

export default function RatingScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={8} pattern="rings">
            {SCORES.map(({ topic, score, x, y, rotate }) => (
                <Plane key={topic} x={x} y={y} rotate={rotate} scale={2}>
                    <Panel className="flex items-center gap-3 px-4 py-3 text-sm font-medium">
                        {topic}
                        <Rating label={topic} value={score} readOnly />
                        <span className="tabular-nums">{score}</span>
                    </Panel>
                </Plane>
            ))}
            <Plane x={600} y={345} rotate={-8} scale={3.2}>
                <Panel className="flex flex-col items-center gap-3 px-10 py-6">
                    <p className="font-semibold">How was this page?</p>
                    <Rating
                        label="Rate this page"
                        labelHidden
                        size="xl"
                        defaultValue={2}
                    />
                    <p className="text-sm text-muted-foreground">
                        4 of 5, Great
                    </p>
                </Panel>
            </Plane>
            <Cursor x={668} y={338} size={60} />
        </Scene>
    );
}
