"use client";

import { RotateCwIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Reveal } from "@/components/ui/reveal";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    [118, "White hydrangeas"],
    [107, "A tall tower against pink clouds"],
    [102, "The word minimal"],
] as const;

export function RevealDefaultDemo(): JSX.Element {
    const [round, setRound] = useState(0);

    return (
        <div className="flex w-full max-w-2xl flex-col items-center gap-6">
            <div key={round} className="w-full space-y-6">
                <Reveal className="text-center">
                    <p className="text-lg leading-6 font-semibold">
                        Pages that arrive softly
                    </p>
                    <p className="text-muted-foreground">
                        Each part comes in as you reach it.
                    </p>
                </Reveal>
                <Reveal
                    stagger={120}
                    delay={200}
                    className="grid grid-cols-3 gap-4"
                >
                    {PICTURES.map(([number, alt]) => (
                        <Image
                            key={number}
                            src={`${URLS.IMAGE_URLS.NATURE}/${number}.webp`}
                            alt={alt}
                            className="aspect-4/3 w-full rounded-xl object-cover"
                        />
                    ))}
                </Reveal>
            </div>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    setRound(round + 1);
                }}
            >
                <RotateCwIcon aria-hidden="true" />
                Play again
            </Button>
        </div>
    );
}
