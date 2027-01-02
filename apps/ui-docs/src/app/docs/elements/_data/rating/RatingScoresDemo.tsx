"use client";

import { type JSX, useState } from "react";

import { Rating } from "@/components/ui/rating";

const TOPICS = ["Design", "Docs", "Speed"];

export function RatingScoresDemo(): JSX.Element {
    const [scores, setScores] = useState([4, 5, 4]);

    const sum = scores.reduce((all, one) => all + one, 0);
    // One digit after the point, such as 4.3.
    const average = Math.round((sum / scores.length) * 10) / 10;

    return (
        <div className="w-full max-w-xs space-y-3 text-sm">
            {TOPICS.map((topic, index) => (
                <div
                    key={topic}
                    className="flex items-center justify-between gap-2"
                >
                    {topic}
                    <Rating
                        label={topic}
                        labelHidden
                        value={scores[index] ?? 0}
                        onValueChange={(next) =>
                            setScores(scores.with(index, next))
                        }
                    />
                </div>
            ))}
            <div className="flex items-center gap-2 border-bs pbs-3 font-medium">
                <span className="flex-1">Average</span>
                <span className="tabular-nums">{average.toFixed(1)}</span>
                {/* One that is only read shows any part of a star. */}
                <Rating label="Average" value={average} readOnly />
            </div>
        </div>
    );
}
