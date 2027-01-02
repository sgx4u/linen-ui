/** The writing direction of an element. */

/**
 * True when the element reads right to left, by its computed style.
 *
 * @example
 * const nextKey = isRtl(list) ? "ArrowLeft" : "ArrowRight";
 */
export function isRtl(element: Element): boolean {
    return getComputedStyle(element).direction === "rtl";
}
