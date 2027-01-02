"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";

const WORDS = ["Not rated yet", "Poor", "Fair", "Good", "Great", "Excellent"];

export function RatingControlledDemo(): JSX.Element {
    const [stars, setStars] = useState(4);

    return (
        <div className="flex flex-col items-center gap-3">
            <Rating
                label="Rate this component"
                labelHidden
                size="xl"
                value={stars}
                onValueChange={setStars}
                valueLabel={(value) => `${value}, ${WORDS[value]}`}
            />
            <p className="text-sm">{WORDS[stars]}</p>
            <Button
                variant="ghost"
                size="sm"
                disabled={stars === 0}
                focusableWhenDisabled
                onClick={() => setStars(0)}
            >
                Clear
            </Button>
        </div>
    );
}
