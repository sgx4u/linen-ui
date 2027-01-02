"use client";

import {
    createContext,
    type JSX,
    type ReactNode,
    use,
    useEffect,
    useState,
} from "react";

import { cn } from "linen-ui";

import classes from "./motion.module.css";

/** The small movements a part of a card can have, by their names. */
export const MOVES = classes as Record<
    "zoom" | "float" | "sway" | "turn" | "beat" | "nudge" | "blink" | "bar",
    string
>;

/** Whether the cards stand still: paused, out of sight, or less motion. */
export const StillContext = createContext(false);

/** What to call every second. */
const callers = new Set<() => void>();
let clock: ReturnType<typeof setInterval> | undefined;

/**
 * Calls back every second, until the function it gives is called. All cards
 * have the same clock: the browser then draws their changes together, and has
 * nothing to do in between.
 */
function onSecond(call: () => void): () => void {
    callers.add(call);
    clock ??= setInterval(() => {
        for (const caller of callers) caller();
    }, 1000);

    return () => {
        callers.delete(call);
        if (callers.size > 0) return;
        clearInterval(clock);
        clock = undefined;
    };
}

/**
 * Renders something that changes by itself: `children` gets a number that goes
 * from 0 up to `count`, and then starts again. Every step has to be as high as
 * the others, or the cards under it jump.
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
    /** The first step, which is also how it looks at rest. */
    start?: number;
    children: (step: number) => ReactNode;
}): ReactNode {
    const isStill = use(StillContext);
    const [step, setStep] = useState(start);

    useEffect(() => {
        if (isStill) return;
        // Not all of them in the same second.
        let seconds = Math.floor(Math.random() * every);

        return onSecond(() => {
            seconds += 1;
            if (seconds % every === 0) setStep((now) => (now + 1) % count);
        });
    }, [isStill, count, every]);

    return children(step);
}

/** Renders the bars of a sound. */
export function SoundBars({ className }: { className?: string }): JSX.Element {
    return (
        <span className={cn("flex h-6 items-center gap-1", className)}>
            {["h-3", "h-5", "h-6", "h-4", "h-3"].map((height, index) => (
                <span
                    key={index}
                    className={cn(
                        "w-1 rounded-full bg-current",
                        height,
                        MOVES.bar,
                    )}
                    style={{ animationDelay: `${index * -370}ms` }}
                />
            ))}
        </span>
    );
}
