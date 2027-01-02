import type { ComponentPropsWithRef, JSX, ReactNode } from "react";

import { cn } from "linen-ui";

import { MOVES } from "./Motion";

// The filled ones are so in light mode only: a big light or bright box glares in
// dark mode.
const LOOKS = {
    plain: "border bg-card",
    primary: "border border-primary bg-primary text-primary-foreground dark:border-border dark:bg-card dark:text-foreground",
    secondary: "border border-secondary bg-secondary text-secondary-foreground dark:border-border dark:bg-card dark:text-foreground",
    soft: "border bg-secondary-accent dark:bg-card",
};

/**
 * Renders the box of a card. Every card is 288px wide, so it only has to look
 * right at that one width.
 */
export function Tile({
    look = "plain",
    className,
    ...props
}: ComponentPropsWithRef<"div"> & {
    look?: keyof typeof LOOKS;
}): JSX.Element {
    return (
        <div
            {...props}
            className={cn(
                "flex flex-col gap-3 overflow-hidden rounded-xl p-4 text-sm shadow-lg transition-colors duration-300",
                LOOKS[look],
                className,
            )}
        />
    );
}

const RATIOS = {
    "1:1": "grid-cols-2",
    "1:1:1": "grid-cols-3",
    "1:2": "grid-cols-[minmax(0,1fr)_minmax(0,2fr)]",
    "2:1": "grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
    "2:3": "grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
    "3:2": "grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
};

/**
 * Renders boxes beside each other in the width of one card, with a space
 * between them, so they look like cards of their own.
 */
export function Split({
    ratio = "1:1",
    className,
    ...props
}: ComponentPropsWithRef<"div"> & {
    ratio?: keyof typeof RATIOS;
}): JSX.Element {
    return (
        <div
            {...props}
            className={cn("grid gap-4", RATIOS[ratio], className)}
        />
    );
}

/** Renders boxes under each other, as high together as the box beside them. */
export function Pile(props: ComponentPropsWithRef<"div">): JSX.Element {
    return <div {...props} className="flex flex-col gap-4 *:grow" />;
}

/** Renders the title of a card with its details right under it. */
export function TileTitle({
    title,
    text,
}: {
    title: ReactNode;
    text?: ReactNode;
}): JSX.Element {
    return (
        <div>
            <p className="text-lg leading-6 font-semibold">{title}</p>
            {text !== undefined && (
                <p className="text-muted-foreground">{text}</p>
            )}
        </div>
    );
}

/**
 * Gives the picture in it the small copy on a tablet and smaller. A larger screen
 * loads the picture itself.
 */
export function PictureSizes({
    number,
    children,
}: {
    /** The number of the sample picture, 1 to 150. */
    number: number;
    /** The image of that picture. */
    children: ReactNode;
}): JSX.Element {
    return (
        <picture className="contents">
            <source
                // The width of `--breakpoint-tablet` in `globals.css`, which a
                // media query cannot read.
                media="(width <= 48rem)"
                srcSet={`/assets/images/nature/400/${number}.webp`}
            />
            {children}
        </picture>
    );
}

/** Renders one of the sample pictures, by its number, 1 to 150. */
export function Picture({
    number,
    isMoving = false,
    className,
}: {
    number: number;
    /** It comes slowly closer, and goes back. */
    isMoving?: boolean;
    className?: string;
}): JSX.Element {
    return (
        <div className={cn("w-full overflow-hidden", className)}>
            <PictureSizes number={number}>
                {/* A plain one: it is decoration, and its size is set by the card. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={`/assets/images/nature/${number}.webp`}
                    alt=""
                    decoding="async"
                    className={cn(
                        "size-full object-cover",
                        isMoving && MOVES.zoom,
                    )}
                />
            </PictureSizes>
        </div>
    );
}
