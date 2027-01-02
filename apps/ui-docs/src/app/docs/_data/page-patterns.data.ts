import type { BackgroundPropsType } from "@/components/ui/background";

import { URLS } from "@/constants/url.constant";
import { sidebarData } from "./sidebar.data";

/** A pattern of the Background, in the size that suits it. */
type PagePatternType = Pick<BackgroundPropsType, "pattern" | "patternSize">;

/** The patterns of the pages. A page has as many places for one at most. */
const PATTERNS: Array<PagePatternType> = [
    { pattern: "petals", patternSize: "lg" },
    { pattern: "hexagons", patternSize: "xl" },
    { pattern: "scales", patternSize: "lg" },
    { pattern: "triangles", patternSize: "lg" },
    { pattern: "leaves", patternSize: "lg" },
    { pattern: "diamonds", patternSize: "lg" },
    { pattern: "lanterns", patternSize: "lg" },
];

/**
 * A place for a pattern: the `top` of the page, its `end`, the `box` of the first
 * page, and some of the sections, in their order.
 */
export type PatternPlaceType = "top" | "end" | "box" | 1 | 2 | 3 | 4;

/** The places of the sections that have a pattern, in their order. */
const SECTION_PLACES: Array<PatternPlaceType> = [1, 2, 3, 4, "box"];

/** The address of every page, in the order of the sidebar. */
const pages = sidebarData.flatMap(({ items }) => items.map(({ href }) => href));

/** Makes a function that gives numbers under a limit, the same ones for a text. */
function createRandom(text: string): (limit: number) => number {
    let seed = 7;
    for (const letter of text)
        seed = Math.imul(seed ^ letter.charCodeAt(0), 16_777_619) >>> 0;

    return (limit) => {
        seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0;

        return Math.floor((seed / 2 ** 32) * limit);
    };
}

/**
 * Gives a page its patterns, by their places. They are drawn by its
 * address, so a page always has the same ones. None is on a page twice, and the
 * pages beside it in the sidebar start with another one.
 *
 * @param pathname Such as "/docs/elements/button".
 */
export function getPagePatterns(pathname: string): {
    patterns: Record<PatternPlaceType, PagePatternType>;
    /** The first section of a guide with a pattern, from 1. */
    firstSection: number;
} {
    const random = createRandom(pathname);
    const shuffle = <Item>(items: Array<Item>): Array<Item> => {
        const rest = [...items];

        return items.flatMap(() => rest.splice(random(rest.length), 1));
    };

    const place = Math.max(0, pages.indexOf(`${URLS.BASE}${pathname}`));
    const top = PATTERNS[place % PATTERNS.length]!;
    const [end, box, first, second, third, fourth] = shuffle(
        PATTERNS.filter((pattern) => pattern !== top),
    );

    return {
        patterns: {
            top,
            end: end!,
            box: box!,
            1: first!,
            2: second!,
            3: third!,
            4: fourth!,
        },
        firstSection: 2 + random(2),
    };
}

/**
 * Gives the place of the pattern a section has, which is every third one.
 *
 * @param index The section, from 0.
 * @param firstSection The first one with a pattern, from 1.
 */
export function getSectionPlace(
    index: number,
    firstSection: number,
): PatternPlaceType | undefined {
    return SECTION_PLACES[(index + 1 - firstSection) / 3];
}
