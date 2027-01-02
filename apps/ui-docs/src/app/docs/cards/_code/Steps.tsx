"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * Renders something that changes by itself: `children` gets a number that goes
 * from 0 up to `count`, and then starts again.
 */
export function Steps({
    count,
    every = 3,
    start = 0,
    children,
}: {
    count: number;
    /** The time of a step, in seconds. */
    every?: number;
    /** The first step, which also stays for a reader who wants less motion. */
    start?: number;
    children: (step: number) => ReactNode;
}): ReactNode {
    const [step, setStep] = useState(start);

    useEffect(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches)
            return undefined;

        const timer = setInterval(
            () => setStep((now) => (now + 1) % count),
            every * 1000,
        );
        return () => clearInterval(timer);
    }, [count, every]);

    return children(step);
}
