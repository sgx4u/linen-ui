/** An effect that an element has when it is named. */

import { addLayer, isQuiet } from "./surface.js";

/** The light inside the surface, and the one on its border alone. */
const lights = [
    "opacity:.16;background:radial-gradient(18rem at var(--x) var(--y),var(--secondary,#38f),transparent)",
    "padding:1.5px;border-radius:inherit;background:radial-gradient(12rem at var(--x) var(--y),var(--secondary,#38f),transparent);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)",
];

/**
 * Lights a surface and its border up around the pointer, in the secondary color
 * of the theme. The light follows the pointer and fades as it leaves. None starts
 * on a surface that is disabled or busy, nor for a reader who asks for reduced
 * motion. Returns how to stop.
 *
 * @example
 * const stop = spotlight(card);
 */
export function spotlight(element: HTMLElement): () => void {
    let layer: HTMLElement | undefined;

    /** Puts the light where the pointer is. */
    const move = ({ clientX, clientY }: PointerEvent): void => {
        if (!layer) {
            if (isQuiet(element)) return;

            layer = addLayer(element);
            // Over the border too.
            layer.style.inset = `-${getComputedStyle(element).borderTopWidth}`;
            for (const css of lights) {
                const light = document.createElement("span");
                light.style.cssText = `position:absolute;inset:0;${css}`;
                layer.append(light);
            }
            layer.animate({ opacity: [0, 1] }, 200);
        }
        const { left, top } = layer.getBoundingClientRect();
        layer.style.setProperty("--x", `${String(clientX - left)}px`);
        layer.style.setProperty("--y", `${String(clientY - top)}px`);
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
