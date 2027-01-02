"use client";

import { type JSX, useEffect, useRef, useState } from "react";

import { loadCards, type TopicType } from "@/app/(landing-page)/_cards";
import type { WallCardType } from "@/app/(landing-page)/_utils/card-deck.util";
import { getCardTitle, getTopicTitle } from "../_data/card-titles.data";

import { StillContext } from "@/app/(landing-page)/_components/Motion";
import { SiteText } from "@/app/_components/site/SiteText";
import { CopyCardButton } from "./CopyCardButton";

/** So far outside of the view the cards of a topic are loaded, and move. */
const NEAR = "600px 0px";

/**
 * Renders the cards of a topic, each in a frame with its name and a button that
 * copies it. They are loaded when the reader comes near.
 */
export function CardTopic({
    topic,
    names,
    isStill,
}: {
    topic: TopicType;
    /** The cards to show. The topic stays out of sight without any. */
    names: Array<string>;
    isStill: boolean;
}): JSX.Element {
    const section = useRef<HTMLElement>(null);
    const [isNear, setIsNear] = useState(false);
    const [cards, setCards] = useState<Array<WallCardType>>();

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setIsNear(entry!.isIntersecting),
            // The page scrolls in a box, so the margin is for that box.
            {
                root: section.current!.closest("[data-page-box]"),
                rootMargin: NEAR,
            },
        );
        observer.observe(section.current!);

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (isNear) void loadCards(topic).then(setCards);
    }, [isNear, topic]);

    const isResting = isStill || !isNear;

    return (
        <section ref={section} hidden={names.length === 0}>
            <SiteText
                id={topic}
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                {getTopicTitle(topic)}
            </SiteText>
            <StillContext value={isResting}>
                <ul
                    data-still={isResting ? "" : undefined}
                    className="mbs-3 columns-[18.5rem] gap-4"
                >
                    {names.map((name) => {
                        const Card = cards?.find(
                            (card) => card.name === name,
                        )?.Card;
                        const title = getCardTitle(name);

                        return (
                            <li
                                key={name}
                                className="mbe-4 break-inside-avoid overflow-hidden rounded-xl border bg-muted-accent dark:bg-background"
                            >
                                <div
                                    inert
                                    className="flex justify-center py-4 select-none"
                                >
                                    <div className="w-72 shrink-0">
                                        {Card === undefined ? (
                                            // One that moves, for every card, would slow the page.
                                            <div className="h-64 rounded-xl bg-muted-light" />
                                        ) : (
                                            <Card />
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-2 border-t bg-background py-1 ps-4 pe-1 dark:bg-card">
                                    <p className="truncate text-sm font-medium">
                                        {title}
                                    </p>
                                    <CopyCardButton
                                        topic={topic}
                                        name={name}
                                        title={title}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </StillContext>
        </section>
    );
}
