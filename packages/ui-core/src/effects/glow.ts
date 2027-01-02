/** An effect that an element has when it is named. */

import { addLayer, isQuiet } from "./surface.js";

/**
 * Lights an element up under the pointer, in the color of its words. The light
 * follows the pointer and fades as it leaves. None starts on an element that is
 * disabled or busy, nor for a reader who asks for reduced motion. Returns how to
 * stop.
 *
 * @example
 * const stop = glow(button);
 */
export function glow(element: HTMLElement): () => void {
    let layer: HTMLElement | undefined;

    /** Puts the light where the pointer is. */
    const move = ({ clientX, clientY }: PointerEvent): void => {
        if (!layer) {
            if (isQuiet(element)) return;

            layer = addLayer(element);
            layer.animate({ opacity: [0, 0.35] }, 200);
            layer.style.opacity = "0.35";
        }
        const { left, top } = element.getBoundingClientRect();
        layer.style.background = `radial-gradient(circle 4rem at ${String(clientX - left - element.clientLeft)}px ${String(clientY - top - element.clientTop)}px,currentColor,transparent)`;
    };

    /** Lets the light fade. */
    const leave = (): void => {
        const old = layer;
        layer = undefined;
        if (!old) return;

        old.animate({ opacity: 0 }, 300).onfinish = () => {
            old.remove();
        };
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);

    return () => {
        element.removeEventListener("pointermove", move);
        element.removeEventListener("pointerleave", leave);
        layer?.remove();
        layer = undefined;
    };
}
