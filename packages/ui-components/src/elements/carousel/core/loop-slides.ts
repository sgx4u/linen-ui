/** A row of slides that goes round: the first slide stands after the last. */

/**
 * Draws the slides of a row from `start` on, with those before it after the last
 * one, and scrolls the row so that `anchor` stays where the user sees it.
 *
 * Only the CSS `order` of the slides changes, so a screen reader and the Tab key
 * keep the order of the page. An `anchor` with no slide changes nothing.
 *
 * @example
 * startRowAt(track, 2, 3); // 2, 3, 4, 0, 1
 */
export function startRowAt(
    track: HTMLElement,
    start: number,
    anchor: number,
): void {
    const slides = Array.from(track.children) as HTMLElement[];
    const orders = slides.map((_, position) => (position < start ? "1" : ""));
    const kept = slides[anchor];
    if (
        kept === undefined ||
        slides.every((slide, at) => slide.style.order === orders[at])
    ) {
        return;
    }

    const before = kept.getBoundingClientRect();
    slides.forEach((slide, position) => {
        slide.style.order = orders[position] as string;
    });
    const after = kept.getBoundingClientRect();
    const left = after.left - before.left;
    const top = after.top - before.top;
    // A row that snaps has kept the slide in place itself, and takes a scroll of a
    // part of a pixel as one to the next slide.
    if (Math.abs(left) < 1 && Math.abs(top) < 1) return;

    track.scrollBy({ left, top, behavior: "instant" });
}

/**
 * Gives the slide a row starts with when it rests on `index`, so that about as
 * many hidden slides stand before it as after it, and it can go both ways.
 *
 * @example
 * restingStart({ index: 0, count: 5, perView: 1 }); // 3
 */
export function restingStart(row: {
    /** The index of the slide the row rests on. */
    readonly index: number;
    /** How many slides there are. */
    readonly count: number;
    /** How many slides are in view. */
    readonly perView: number;
}): number {
    const { index, count, perView } = row;
    const hidden = Math.max(0, count - Math.ceil(perView));

    return (index - Math.floor(hidden / 2) + count) % count;
}
