"use client";

import { type JSX, useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Typeset } from "@/components/ui/typeset";

const BLOCKS = [
    <h3 key="title">Make your page faster</h3>,
    <p key="intro">Three small changes do most of the work:</p>,
    <ol key="list">
        <li>
            Load the <code>Chart</code> only when it is needed.
        </li>
        <li>Give every picture its width and height.</li>
        <li>
            Put a long list in a <code>Virtualizer</code>.
        </li>
    </ol>,
    <p key="end">
        Start with the first one. It is a change of <strong>one line</strong>.
    </p>,
];

export function TypesetReplyDemo(): JSX.Element {
    const [count, setCount] = useState(1);
    const isWriting = count < BLOCKS.length;

    useEffect(() => {
        if (!isWriting) return undefined;

        const timer = setTimeout(() => setCount(count + 1), 900);

        return () => clearTimeout(timer);
    }, [count, isWriting]);

    return (
        <div className="flex min-h-80 w-full max-w-md flex-col items-start gap-3">
            <Typeset size="sm" aria-busy={isWriting}>
                {BLOCKS.slice(0, count)}
            </Typeset>
            {isWriting ? (
                <span className="w-fit shimmer text-sm text-muted-foreground">
                    Writing…
                </span>
            ) : (
                <Button size="sm" variant="outline" onClick={() => setCount(1)}>
                    <RotateCcwIcon aria-hidden="true" />
                    Write it again
                </Button>
            )}
        </div>
    );
}
