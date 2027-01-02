/**
 * The arithmetic of a long list of items of one size: which of them are
 * near the view, and where to scroll for one of them. Pure functions, in
 * pixels.
 */

/** The range of items to draw. */
export type VisibleWindowType = {
    /** The index of the first item to draw. */
    readonly start: number;
    /** The index after the last item to draw. */
    readonly end: number;
};

/**
 * Gives the items in the view, and `overscan` more on each side.
 *
 * The range stays inside the list, and is empty when the list is.
 *
 * @example
 * visibleWindow({
 *     count: 100,
 *     itemSize: 10,
 *     scrollOffset: 200,
 *     viewSize: 50,
 *     overscan: 2,
 * }); // { start: 18, end: 27 }
 * @see {@link scrollOffsetOfIndex} Gives where to scroll for an item.
 */
export function visibleWindow(input: {
    /** How many items the list has. */
    readonly count: number;
    /** The size of each item along the scroll, in pixels; more than zero. */
    readonly itemSize: number;
    /** How far the list is scrolled, in pixels; negative before it is reached. */
    readonly scrollOffset: number;
    /** The size of the view along the scroll, in pixels. */
    readonly viewSize: number;
    /** Extra items to draw on each side. */
    readonly overscan: number;
}): VisibleWindowType {
    const { count, itemSize, scrollOffset, viewSize, overscan } = input;
    const first = Math.floor(scrollOffset / itemSize) - overscan;
    const last = Math.ceil((scrollOffset + viewSize) / itemSize) + overscan;
    const end = Math.max(0, Math.min(count, last));

    return { start: Math.max(0, Math.min(first, end)), end };
}

/**
 * Gives the scroll offset that puts an item at the start, center or end of
 * the view.
 *
 * The result is held between zero and the furthest the list can scroll.
 *
 * @example
 * scrollOffsetOfIndex({
 *     index: 20,
 *     count: 100,
 *     itemSize: 10,
 *     viewSize: 50,
 *     align: "center",
 * }); // 180
 * @see {@link visibleWindow} Gives the items to draw at an offset.
 */
export function scrollOffsetOfIndex(input: {
    /** The index of the item to show. */
    readonly index: number;
    /** How many items the list has. */
    readonly count: number;
    /** The size of each item along the scroll, in pixels; more than zero. */
    readonly itemSize: number;
    /** The size of the view along the scroll, in pixels. */
    readonly viewSize: number;
    /** Where in the view the item goes. */
    readonly align: "start" | "center" | "end";
}): number {
    const { index, count, itemSize, viewSize, align } = input;
    const room = viewSize - itemSize;
    const before = { start: 0, center: room / 2, end: room }[align];
    const furthest = Math.max(0, count * itemSize - viewSize);

    return Math.min(furthest, Math.max(0, index * itemSize - before));
}
