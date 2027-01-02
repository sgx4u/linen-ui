/** When the words about a moment change. */

const minute = 60_000;
const hour = 60 * minute;

/**
 * Gives how long to keep the words for `date` at `now`, in milliseconds: up to
 * the next half of a second, a minute or an hour, by how far away the moment is.
 * The words are rounded, so 90 seconds are 2 minutes. Words that change at
 * midnight, such as `yesterday`, can stay up to half an hour longer.
 *
 * @example
 * nextChange({ date: 0, now: 80_000 }); // 10_000
 */
export function nextChange(input: {
    /** The moment the words are about, in milliseconds. */
    readonly date: number;
    /** What time it is, in milliseconds. */
    readonly now: number;
}): number {
    const passed = input.now - input.date;
    const away = Math.abs(passed);
    const half = (away < minute ? 1000 : away < hour ? minute : hour) / 2;

    // A half is rounded up, so before the moment it has to be behind.
    return passed < 0 ? (away % half) + 1 : half - (away % half);
}
