/** What a Carousel shares with its Parts. */

import { createContext, use, type Context, type RefObject } from "react";
import type { CarouselOrientationType } from "../core/carousel-definition.js";

/** The way a row goes: to the slide after, or to the one before. */
export type CarouselWayType = "next" | "previous";

/** What the Parts of a Carousel share. */
export type CarouselSharedType = {
    /** The accessible name: what the slides are. */
    readonly label: string;
    /** The way the slides go. */
    readonly orientation: CarouselOrientationType;
    /** Whether the first slide follows the last one. */
    readonly loop: boolean;
    /** The index of the current slide. */
    readonly index: number;
    /** The index of the last slide the row can start with. */
    readonly last: number;
    /** Keeps that index as the drawn slides give it, whatever their widths. */
    readonly setLast: (last: number) => void;
    /** Goes to a slide. */
    readonly goTo: (index: number) => void;
    /** Goes to the slide after, or before, and round the end when it loops. */
    readonly step: (way: CarouselWayType) => void;
    /** The way the row has to go to the current slide, until it sets off. */
    readonly wayRef: RefObject<CarouselWayType | null>;
    /** How many slides there are. */
    readonly count: number;
    /** How many slides are in view. */
    readonly perView: number;
    /** The space between two slides, in pixels. */
    readonly gap: number;
    /** Whether it goes to the next slide by itself. */
    readonly autoPlay: boolean;
    /** Whether the slides move by themselves now. */
    readonly playing: boolean;
    /** Whether the user paused it. */
    readonly paused: boolean;
    /** Pauses it, or lets it go on. */
    readonly setPaused: (paused: boolean) => void;
};

/** Gives the Parts of a Carousel what they share. */
export const CarouselContext: Context<CarouselSharedType | null> =
    createContext<CarouselSharedType | null>(null);

/**
 * Gives a Part what the Carousel around it shares.
 *
 * @throws {Error} When `part` is not inside a `Carousel`.
 * @example
 * const { index, goTo } = useCarousel();
 * @see Carousel
 */
export function useCarousel(part = "useCarousel"): CarouselSharedType {
    const carousel = use(CarouselContext);
    if (carousel === null) {
        throw new Error(`${part} must be inside a Carousel.`);
    }

    return carousel;
}

/**
 * Gives the index of the last slide the row can start with, for slides of one
 * size. It holds until the row is drawn and can be measured.
 *
 * @example
 * lastPlace(5, 2); // 3
 * @see Carousel
 */
export function lastPlace(count: number, perView: number): number {
    return Math.max(0, Math.ceil(count - perView));
}
