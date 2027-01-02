/** An effect that an element has when it is named. */

import { addLayer, isQuiet } from "./surface.js";

/** How long a wave takes to cover the element, in milliseconds. */
const waveTime = 500;

/**
 * Sends a wave over an element from the place of each press, in the color of its
 * words. A disabled or busy one has none, and nothing moves when the reader asks
 * for reduced motion. Returns how to stop.
 *
 * @example
 * const stop = ripple(button);
 */
export function ripple(element: HTMLElement): () => void {
    /** Draws the wave of one press, and takes it away at its end. */
    const press = (event: PointerEvent): void => {
        if (isQuiet(element)) return;

        const { left, top, width, height } = element.getBoundingClientRect();
        const x = event.clientX - left;
        const y = event.clientY - top;
        // As far as the corner that is the farthest away.
        const radius = Math.hypot(
            Math.max(x, width - x),
            Math.max(y, height - y),
        );
        const edge = addLayer(element);
        const wave = document.createElement("span");
        wave.style.cssText = `position:absolute;left:${String(x - radius - element.clientLeft)}px;top:${String(y - radius - element.clientTop)}px;width:${String(2 * radius)}px;height:${String(2 * radius)}px;border-radius:50%;background:currentColor`;
        edge.append(wave);

        wave.animate(
            [
                { scale: 0, opacity: 0.3 },
                { scale: 1, opacity: 0 },
            ],
            { duration: waveTime, easing: "ease-out" },
        ).onfinish = () => {
            edge.remove();
        };
    };
    element.addEventListener("pointerdown", press);

    return () => {
        element.removeEventListener("pointerdown", press);
    };
}
