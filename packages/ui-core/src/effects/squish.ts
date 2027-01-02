/** An effect that an element has when it is named. */

import { isQuiet } from "./surface.js";

/** How small it gets while it is held. */
const smallest = 0.93;

/**
 * Presses an element in while it is held, and lets it spring back. A disabled or
 * busy one stays as it is, and so does one whose reader asks for reduced motion.
 * Returns how to stop.
 *
 * @example
 * const stop = squish(button);
 */
export function squish(element: HTMLElement): () => void {
    let held: Animation | undefined;

    /** Presses it in, and keeps it there. */
    const press = (): void => {
        if (isQuiet(element)) return;

        // A second finger must not leave the first one's behind.
        held?.cancel();
        held = element.animate(
            { scale: [1, smallest] },
            { duration: 100, easing: "ease-out", fill: "forwards" },
        );
    };

    /** Lets it go, a little too far at first. */
    const release = (): void => {
        if (!held) return;

        held.cancel();
        held = undefined;
        element.animate(
            { scale: [smallest, 1.03, 0.99, 1] },
            { duration: 350, easing: "ease-out" },
        );
    };
    const ends = ["pointerup", "pointercancel", "pointerleave"] as const;
    element.addEventListener("pointerdown", press);
    for (const end of ends) element.addEventListener(end, release);

    return () => {
        element.removeEventListener("pointerdown", press);
        for (const end of ends) element.removeEventListener(end, release);
        held?.cancel();
    };
}
