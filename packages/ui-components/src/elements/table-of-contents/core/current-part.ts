/** Which part of a page is being read. */

/**
 * Gives the index of the part being read: the last one that starts at the line
 * or above it, and the last of all at the end of the page. Before the first one
 * it is the first.
 *
 * @returns The index, or `-1` when there is no part.
 * @example
 * currentPartIndex({ tops: [-200, 10, 300], line: 16, atEnd: false }); // 1
 */
export function currentPartIndex(input: {
    /** Where each part starts, from the top of the view, in order. */
    readonly tops: readonly number[];
    /** Where reading starts, from the top of the view. */
    readonly line: number;
    /** Whether the page cannot scroll further down. */
    readonly atEnd: boolean;
}): number {
    const { tops, line, atEnd } = input;
    if (atEnd) return tops.length - 1;

    const next = tops.findIndex((top) => top > line);
    if (next === -1) return tops.length - 1;

    return Math.max(next - 1, 0);
}
