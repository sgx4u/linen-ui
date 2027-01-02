/**
 * Where each message of a Toaster stands: on a pile, or in a list once the pile
 * is open.
 */

import type { ToastType } from "./toast-queue.js";

/** The place of one message. */
export type ToastPlaceType = {
    /** How far it is from the edge the newest one is at, in pixels. */
    readonly offset: number;
    /** Its size, where 1 is the full one. */
    readonly scale: number;
    /** Its height in pixels, or `undefined` until it is measured. */
    readonly height: number | undefined;
    /** Whether another message covers it, so its words are not shown. */
    readonly behind: boolean;
    /** Whether it is so far back that nothing of it shows. */
    readonly hidden: boolean;
};

/** How many messages of the pile are seen behind the front one. */
const seenBehind = 2;
/** How far a message sticks out behind the one before it, in pixels. */
const peek = 10;
/** How much smaller each message is than the one before it. */
const shrink = 0.05;
/** The space between two messages of the open list, in pixels. */
const gap = 8;

/**
 * Gives the place of each message, and the height of all of them together.
 *
 * On the pile the newest is in front, two more show an edge behind it, and the
 * others wait unseen. All have the height of the front one, so a tall message does
 * not stick out. Open, they are a list with the newest first. One that leaves
 * keeps its place, and the others close up at once.
 *
 * @example
 * const { places, height } = stackToasts({ toasts: queue.list(), heights, open });
 */
export function stackToasts(input: {
    /** The messages, oldest first. */
    readonly toasts: readonly ToastType[];
    /** The height each one needs, by its id. */
    readonly heights: ReadonlyMap<number, number>;
    /** Whether the pile is open. */
    readonly open: boolean;
}): {
    /** The place of each message, by its id. */
    readonly places: ReadonlyMap<number, ToastPlaceType>;
    /** The height of them all, in pixels. */
    readonly height: number;
} {
    const { heights, open } = input;
    const newestFirst = [...input.toasts].reverse();
    const front = newestFirst.find(({ leaving }) => !leaving) ?? newestFirst[0];
    const frontHeight = front && heights.get(front.id);
    const places = new Map<number, ToastPlaceType>();
    let before = 0;
    let used = 0;
    for (const { id, leaving } of newestFirst) {
        const own = heights.get(id);
        const depth = Math.min(before, seenBehind);
        places.set(
            id,
            open
                ? {
                      offset: used,
                      scale: 1,
                      height: own,
                      behind: false,
                      hidden: false,
                  }
                : {
                      offset: depth * peek,
                      scale: 1 - depth * shrink,
                      height: before === 0 ? own : frontHeight,
                      behind: before > 0,
                      hidden: before > seenBehind,
                  },
        );
        if (leaving) continue;

        before += 1;
        used += (own ?? 0) + gap;
    }

    return {
        places,
        height: open && before > 0 ? used - gap : (frontHeight ?? 0),
    };
}
