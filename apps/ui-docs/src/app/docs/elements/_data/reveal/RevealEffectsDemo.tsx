"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/ui/reveal";

const EFFECTS = ["fade", "up", "down", "start", "end", "zoom", "blur"] as const;

export function RevealEffectsDemo(): JSX.Element {
    const [effect, setEffect] = useState<(typeof EFFECTS)[number]>("zoom");
    const [round, setRound] = useState(0);

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-6">
            <div className="flex flex-wrap justify-center gap-2">
                {EFFECTS.map((name) => (
                    <Button
                        key={name}
                        size="sm"
                        variant={name === effect ? "primary" : "outline"}
                        aria-pressed={name === effect}
                        onClick={() => {
                            setEffect(name);
                            setRound(round + 1);
                        }}
                    >
                        {name}
                    </Button>
                ))}
            </div>
            <Reveal key={round} effect={effect} className="w-full max-w-xs">
                <Card className="items-center">
                    <CardTitle>{effect}</CardTitle>
                </Card>
            </Reveal>
        </div>
    );
}
