/** Brings one item of a list into view without moving the page around the list. */

/**
 * Scrolls `list` as little as it takes to show `item`. `scrollIntoView` would
 * scroll the page and every other box around the list too. A list that is drawn
 * smaller or larger, as while its layer opens, is scrolled by its real size. The
 * `scroll-margin` around the item is kept free, as for a name that stays above it
 * or a fade over the edge.
 *
 * With `middle` the item goes to the middle of the height of the list, or as near
 * to it as the ends of the list let it.
 *
 * @example
 * scrollInside(list, list.querySelector("[aria-selected=true]"));
 */
export function scrollInside(
    list: HTMLElement,
    item: Element,
    middle = false,
): void {
    const view = list.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    // A list that is not drawn has no size, and nothing to scroll.
    const scale = view.height / list.offsetHeight || 1;
    const free = getComputedStyle(item);
    list.scrollBy(
        distance(
            box.left - parseFloat(free.scrollMarginLeft) * scale,
            box.right + parseFloat(free.scrollMarginRight) * scale,
            view.left,
            view.right,
        ) / scale,
        (middle
            ? (box.top + box.bottom - view.top - view.bottom) / 2
            : distance(
                  box.top - parseFloat(free.scrollMarginTop) * scale,
                  box.bottom + parseFloat(free.scrollMarginBottom) * scale,
                  view.top,
                  view.bottom,
              )) / scale,
    );
}

/** How far to scroll so that `start` to `end` fits between `from` and `to`. */
function distance(
    start: number,
    end: number,
    from: number,
    to: number,
): number {
    return start < from ? start - from : Math.max(end - to, 0);
}
