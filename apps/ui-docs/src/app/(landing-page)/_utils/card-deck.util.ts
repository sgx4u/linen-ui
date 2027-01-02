import type { ComponentType } from "react";

/** A card of the wall, with the file it is in and its name there. */
export type WallCardType = {
    topic: string;
    name: string;
    Card: ComponentType;
};

/** The cards that wait for their turn on the wall. */
export type CardDeckType = {
    /** Puts new cards between the ones that wait, each at a random place. */
    add: (cards: Array<WallCardType>) => void;
    /** Takes the next card. It is undefined when every one is on the wall. */
    draw: () => WallCardType | undefined;
    /** Puts a card that left the wall behind all the others. */
    giveBack: (card: WallCardType) => void;
};

/** So many cards in a row are each about something else. */
const APART = 5;

/**
 * Makes a deck in a random order, so the wall is another one at every visit. A
 * card is never on the wall twice, and cards of one topic stay apart.
 */
export function createCardDeck(): CardDeckType {
    const waiting: Array<WallCardType> = [];
    let recent: Array<string> = [];

    return {
        add(cards) {
            for (const card of cards)
                waiting.splice(
                    Math.floor(Math.random() * (waiting.length + 1)),
                    0,
                    card,
                );
        },
        draw() {
            const other = waiting.findIndex(
                ({ topic }) => !recent.includes(topic),
            );
            const [card] = waiting.splice(Math.max(other, 0), 1);
            if (card !== undefined)
                recent = [card.topic, ...recent].slice(0, APART);

            return card;
        },
        giveBack(card) {
            waiting.push(card);
        },
    };
}
