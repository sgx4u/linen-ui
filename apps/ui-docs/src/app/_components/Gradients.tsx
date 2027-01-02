import type { JSX } from "react";

import { cn } from "linen-ui";

type GradientPropsType = {
    className?: string;
};

/**
 * The same light on a phone, drawn by a gradient that fades out: a blur this wide
 * is too much work there.
 */
const LIGHT = "max-tablet:scale-150 max-tablet:bg-radial max-tablet:opacity-30 max-tablet:to-transparent max-tablet:to-70% max-tablet:blur-none";

/** Renders the pink light behind the first page. */
export function GradientCirclePink({
    className,
}: GradientPropsType): JSX.Element {
    return (
        <div
            className={cn(
                "absolute size-full rounded-full bg-linear-to-br from-pink-300 to-orange-200 opacity-70 blur-[150px]",
                LIGHT,
                className,
            )}
        />
    );
}

/** Renders the purple light behind the first page. */
export function GradientCirclePurple({
    className,
}: GradientPropsType): JSX.Element {
    return (
        <div
            className={cn(
                "absolute size-full rounded-full bg-linear-to-tr from-purple-400 to-blue-300 opacity-50 blur-[150px]",
                LIGHT,
                className,
            )}
        />
    );
}
