"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextAnimate } from "@/components/ui/text-animate";

export function TextAnimateCharacterDemo(): JSX.Element {
    const [turn, setTurn] = useState(0);
    const by = turn % 2 === 0 ? "character" : "word";

    return (
        <div className="flex flex-col items-center gap-6">
            <p
                key={turn}
                className="text-center text-4xl font-bold laptop:text-5xl"
            >
                <TextAnimate
                    effect="drop"
                    by={by}
                    speed={by === "character" ? 25 : 90}
                    text="Your theme, on every page"
                />
            </p>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    setTurn(turn + 1);
                }}
            >
                By {by === "character" ? "word" : "character"}
            </Button>
        </div>
    );
}
