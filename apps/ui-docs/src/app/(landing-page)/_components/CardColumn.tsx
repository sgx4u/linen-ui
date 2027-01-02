"use client";

import { type JSX, useEffect, useRef, useState } from "react";

import { cn } from "linen-ui";

import type { CardDeckType, WallCardType } from "../_utils/card-deck.util";

type CardColumnPropsType = {
    deck: CardDeckType;
    /** It moves up, and else down. */
    isUp: boolean;
    /** In pixels a second. */
    speed: number;
    isStill: boolean;
};

/** The space between two cards, which is `gap-4`. */
const GAP = 16;
/** So far outside of the window a card is drawn already, or still. */
const MARGIN = 240;
/** How far a column can go: about nine hours. */
const WAY = 1_000_000;
/** How often it looks for cards to add and to remove, in milliseconds. */
const CHECK = 500;

/**
 * The frame in which a column added a card. Only one card is added in a frame,
 * by all columns together, so the page never stops for them.
 */
let lastFrame: CSSNumberish | null = null;

/**
 * Renders a column of cards that moves without an end. Only the cards near the
 * window are there: one that left goes back to the deck, and its room stays as
 * an empty space, so the others do not jump.
 */
export function CardColumn({
    deck,
    isUp,
    speed,
    isStill,
}: CardColumnPropsType): JSX.Element {
    const track = useRef<HTMLDivElement>(null);
    const motion = useRef<Animation>(undefined);
    const [{ cards, room }, setShown] = useState<{
        cards: Array<WallCardType>;
        /** The height of the cards that left. */
        room: number;
    }>({ cards: [], room: 0 });
    const [isFull, setIsFull] = useState(false);

    useEffect(() => {
        const run = track.current!.animate(
            { translate: ["0 0", `0 ${isUp ? -WAY : WAY}px`] },
            WAY / (speed / 1000),
        );
        // Each column starts somewhere else, so the cards are not in rows.
        run.currentTime = (Math.random() * MARGIN) / (speed / 1000);
        run.pause();
        motion.current = run;

        return () => run.cancel();
    }, [isUp, speed]);

    useEffect(() => {
        if (isStill || !isFull) motion.current?.pause();
        else motion.current?.play();
    }, [isStill, isFull]);

    // After every change, until the window is full, and then now and again.
    useEffect(() => {
        let frame = 0;
        const check = (): void => {
            const now = document.timeline.currentTime;
            if (now === lastFrame) {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(check);

                return;
            }

            const node = track.current!;
            const gone =
                (Number(motion.current?.currentTime ?? 0) * speed) / 1000;
            const heights = [...node.children].map(
                (child) => (child as HTMLElement).offsetHeight + GAP,
            );

            let left = 0;
            let roomLeft = room;
            while (
                left < heights.length &&
                roomLeft + heights[left]! < gone - MARGIN
            )
                roomLeft += heights[left++]!;

            const end = heights.reduce((sum, height) => sum + height, room);
            const isShort =
                end < gone + node.parentElement!.clientHeight + MARGIN;
            const added = isShort ? deck.draw() : undefined;

            if (left > 0 || added !== undefined) {
                lastFrame = now;
                for (const card of cards.slice(0, left)) deck.giveBack(card);
                setShown({
                    cards: [
                        ...cards.slice(left),
                        ...(added === undefined ? [] : [added]),
                    ],
                    room: roomLeft,
                });
            }
            if (added === undefined) setIsFull(true);
        };
        frame = requestAnimationFrame(check);
        const timer = setInterval(check, CHECK);

        return () => {
            cancelAnimationFrame(frame);
            clearInterval(timer);
        };
    }, [cards, room, deck, speed]);

    return (
        <div
            className={cn(
                "relative h-full w-72 shrink-0 transition-opacity duration-1000",
                !isFull && "opacity-0",
            )}
        >
            <div
                ref={track}
                className={cn(
                    "absolute inset-x-0 flex gap-4 will-change-transform",
                    isUp ? "top-0 flex-col" : "bottom-0 flex-col-reverse",
                )}
                style={isUp ? { paddingTop: room } : { paddingBottom: room }}
            >
                {cards.map(({ topic, name, Card }) => (
                    <div
                        key={`${topic}/${name}`}
                        // A change in a card is no work for the others.
                        className="contain-layout contain-style"
                    >
                        <Card />
                    </div>
                ))}
            </div>
        </div>
    );
}
