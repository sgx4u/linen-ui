"use client";

import { RotateCwIcon } from "lucide-react";
import Link from "next/link";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextAnimate } from "@/components/ui/text-animate";

export function TextAnimateDefaultDemo(): JSX.Element {
    const [round, setRound] = useState(0);

    return (
        <div className="flex max-w-xl flex-col text-center">
            <h3
                key={round}
                className="text-4xl font-bold text-balance laptop:text-5xl"
            >
                <TextAnimate text="Build with elements you own" effect="blur" />
            </h3>
            <p className="mt-2 text-muted-foreground">
                For your{" "}
                <TextAnimate
                    effect="type"
                    text={["docs", "dashboard", "landing page", "next idea"]}
                    className="font-medium text-foreground"
                />
            </p>
            <div className="mt-3 flex justify-center gap-2">
                <Button asChild>
                    <Link href="/docs/installation">Get started</Link>
                </Button>
                <Button
                    variant="outline"
                    onClick={() => {
                        setRound(round + 1);
                    }}
                >
                    <RotateCwIcon aria-hidden="true" />
                    Play again
                </Button>
            </div>
        </div>
    );
}
