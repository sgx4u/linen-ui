"use client";

import { type JSX, useEffect, useState, useSyncExternalStore } from "react";
import { PauseIcon, PlayIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { loadCards, TOPICS } from "../_cards";
import { type CardDeckType, createCardDeck } from "../_utils/card-deck.util";
import { waitForPage, waitForRest } from "../_utils/page-rest.util";
import { useLessMotion } from "../_utils/useLessMotion.hook";
import { CardColumn } from "./CardColumn";
import { Fade } from "./Fade";
import { StillContext } from "./Motion";

/** The width of a column with the space beside it, in pixels. */
const COLUMN = 304;
/** The cards are a little smaller on a phone. */
const PHONE = 576;
const PHONE_ZOOM = 0.8;
/** The speed of each column, in pixels a second. */
const SPEEDS = [26, 20, 30, 22, 28];
/** So many topics are loaded at a time. */
const TOPICS_AT_ONCE = 6;
/** A card with the space under it is at least so high in most columns. */
const CARD = 140;
/** What a column draws above and below the window, in pixels. */
const OUTSIDE = 480;

/** Calls back when something changes that the wall depends on. */
function watchWindow(onChange: () => void): () => void {
    window.addEventListener("resize", onChange);
    document.addEventListener("visibilitychange", onChange);

    return () => {
        window.removeEventListener("resize", onChange);
        document.removeEventListener("visibilitychange", onChange);
    };
}

/** Gives how many columns fill the window: 2 on a phone, 5 on a laptop. */
function countColumns(): number {
    const zoom = innerWidth < PHONE ? PHONE_ZOOM : 1;

    return Math.max(2, Math.ceil(innerWidth / (COLUMN * zoom)));
}

/**
 * Renders columns of cards behind the words of the first page, each in the
 * other direction than the one beside it. They are only to look at: the
 * keyboard, the pointer and a screen reader go past them.
 */
export function CardWall(): JSX.Element {
    const columns = useSyncExternalStore(watchWindow, countColumns, () => 0);
    const isCalm = useLessMotion();
    const isHidden = useSyncExternalStore(
        watchWindow,
        () => document.hidden,
        () => false,
    );
    const [isPaused, setIsPaused] = useState(false);
    const [deck, setDeck] = useState<CardDeckType>();

    const isStill = isPaused || isCalm || isHidden;

    useEffect(() => {
        let isGone = false;
        const load = async (): Promise<void> => {
            // The words of the page come first.
            await waitForPage();
            if (isGone) return;

            const ready = createCardDeck();
            const topics = TOPICS.toSorted(() => Math.random() - 0.5);
            // Enough to fill every column, or some of them would have gaps.
            let missing =
                countColumns() * Math.ceil((innerHeight + OUTSIDE) / CARD);
            while (missing > 0 && topics.length > 0) {
                const next = topics.splice(0, TOPICS_AT_ONCE);
                const cards = (await Promise.all(next.map(loadCards))).flat();
                if (isGone) return;
                ready.add(cards);
                missing -= cards.length;
            }
            setDeck(ready);

            // One after another, so they do not get in the way of the page.
            for (const topic of topics) {
                await waitForRest();
                if (isGone) return;
                const cards = await loadCards(topic);
                if (isGone) return;
                ready.add(cards);
            }
        };
        void load();

        return () => {
            isGone = true;
        };
    }, []);

    return (
        <>
            <StillContext value={isStill}>
                <div
                    aria-hidden="true"
                    inert
                    data-still={isStill ? "" : undefined}
                    className="absolute inset-0 flex justify-center gap-4 overflow-hidden select-none max-mobile:[zoom:0.8]"
                >
                    {deck !== undefined &&
                        Array.from({ length: columns }, (_, index) => (
                            <CardColumn
                                key={index}
                                deck={deck}
                                isUp={index % 2 === 0}
                                speed={SPEEDS[index % SPEEDS.length]!}
                                isStill={isStill}
                            />
                        ))}
                </div>
            </StillContext>
            <Fade />
            {!isCalm && (
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label={isPaused ? "Move the cards" : "Stop the cards"}
                    className="absolute right-4 bottom-4 z-10 rounded-full"
                    onClick={() => setIsPaused(!isPaused)}
                >
                    {isPaused ? (
                        <PlayIcon aria-hidden="true" className="size-6" />
                    ) : (
                        <PauseIcon aria-hidden="true" className="size-6" />
                    )}
                </Button>
            )}
        </>
    );
}
