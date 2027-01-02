/** How many items of one line fit in it. */

/**
 * Gives how many items are shown in a line, the rest leaving for a button that
 * stands for them.
 *
 * Everything is shown when it fits. Otherwise room is kept for the button, and
 * items are taken from the first width on while they fit, but never fewer than
 * `minVisible`.
 *
 * @returns The count, from 0 to the number of widths.
 * @example
 * overflowVisibleCount({
 *     widths: [80, 80, 80],
 *     gap: 8,
 *     more: 40,
 *     room: 180,
 *     minVisible: 0,
 * }); // 1
 */
export function overflowVisibleCount(input: {
    /** The width of each item, the one that stays longest first. */
    readonly widths: readonly number[];
    /** The space between two things in the line. */
    readonly gap: number;
    /** The width of the button. */
    readonly more: number;
    /** The width of the line. */
    readonly room: number;
    /** The fewest items to show. */
    readonly minVisible: number;
}): number {
    const { widths, gap, more, minVisible } = input;
    // Widths are fractions of a pixel, which add up to a hair too much.
    const room = input.room + 0.5;
    const all = widths.reduce((sum, width) => sum + width + gap, -gap);
    if (all <= room) return widths.length;

    let used = more;
    let count = 0;
    for (const width of widths) {
        used += gap + width;
        if (used > room) break;
        count += 1;
    }

    return Math.max(count, Math.min(minVisible, widths.length));
}
