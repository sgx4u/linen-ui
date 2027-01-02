/**
 * Countdown reports the time left until a moment, once a second. It
 * binds no element, so it is a start function that returns a stop
 * function. Importing this module starts no timer.
 */

import { rethrowLater } from "linen-ui";

/** The time left, split into whole units. */
export type CountdownPartsType = {
    /** Whole days left. */
    readonly days: number;
    /** Hours left beyond the days, 0 to 23. */
    readonly hours: number;
    /** Minutes left beyond the hours, 0 to 59. */
    readonly minutes: number;
    /** Seconds left beyond the minutes, 0 to 59. */
    readonly seconds: number;
    /** True when no time is left. */
    readonly done: boolean;
};

/**
 * Reports the time left until a moment, once a second.
 *
 * Calls `onTick` at once, then on each whole second left, and for the last
 * time when it is `done`. A moment that has passed gives that one call. A
 * part of a second counts as a whole one, so zero is shown only at the end.
 * Each tick is timed from the moment, so the display does not drift. An
 * error `onTick` throws is reported to the page and does not end the ticks.
 *
 * @returns A function that stops the ticks.
 * @example
 * const stop = startCountdown({
 *     moment: Date.now() + 90_000,
 *     onTick: ({ minutes, seconds, done }) => {
 *         label.textContent = done ? "Done" : `${minutes}:${seconds}`;
 *     },
 * });
 */
export function startCountdown(input: {
    /** When the countdown ends, in epoch milliseconds. */
    readonly moment: number;
    /** Called with the time left. */
    readonly onTick: (parts: CountdownPartsType) => void;
}): () => void {
    const { moment, onTick } = input;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let last: number | undefined;

    /** Sets the timer for the next whole second and reports the time left. */
    const tick = (): void => {
        const wait = moment - Date.now();
        const left = Math.max(0, Math.ceil(wait / 1000));
        if (left > 0) timer = setTimeout(tick, wait % 1000 || 1000);
        // A timer may run a moment early, still in the second reported last.
        if (left === last) return;
        last = left;

        try {
            onTick({
                days: Math.floor(left / 86_400),
                hours: Math.floor(left / 3600) % 24,
                minutes: Math.floor(left / 60) % 60,
                seconds: left % 60,
                done: left === 0,
            });
        } catch (error) {
            // Thrown from here, the first call would keep `startCountdown` from
            // returning the function that stops the ticks.
            rethrowLater(error);
        }
    };

    tick();

    return () => {
        clearTimeout(timer);
    };
}
