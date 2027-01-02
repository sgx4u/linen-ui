/** An effect that an element has when it is named. */

import { isQuiet } from "./surface.js";

/** The part of the way to the pointer that the element goes. */
const pull = 0.25;
/** The part of the way that is left it goes in each frame. */
const ease = 0.18;

/**
 * Pulls an element a little towards the mouse while it is over it, and lets it
 * glide back. A finger does not pull. A disabled or busy one stays, and so does one
 * whose reader asks for reduced motion. Returns how to stop.
 *
 * @example
 * const stop = magnet(button);
 */
export function magnet(element: HTMLElement): () => void {
    let x = 0;
    let y = 0;
    let goal: readonly [number, number] = [0, 0];
    let frame = 0;

    /** Goes a part of the way, until it is there. */
    const step = (): void => {
        const [right, down] = goal;
        x += (right - x) * ease;
        y += (down - y) * ease;
        const isThere = Math.hypot(right - x, down - y) < 0.1;
        if (isThere) [x, y] = goal;
        element.style.translate =
            isThere && right === 0 && down === 0
                ? ""
                : `${x.toFixed(2)}px ${y.toFixed(2)}px`;
        frame = isThere ? 0 : requestAnimationFrame(step);
    };

    /** Sets where it goes, and starts it when it rests. */
    const go = (right: number, down: number): void => {
        goal = [right, down];
        frame ||= requestAnimationFrame(step);
    };

    /** Follows the mouse, from the middle of its own place. */
    const move = (event: PointerEvent): void => {
        if (event.pointerType === "touch" || isQuiet(element)) return;

        const { left, top, width, height } = element.getBoundingClientRect();
        go(
            (event.clientX - (left - x + width / 2)) * pull,
            (event.clientY - (top - y + height / 2)) * pull,
        );
    };

    /** Goes back to its place. */
    const leave = (): void => {
        if (x !== 0 || y !== 0 || frame !== 0) go(0, 0);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);

    return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        cancelAnimationFrame(frame);
        element.style.translate = "";
    };
}
