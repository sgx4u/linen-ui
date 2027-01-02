/** An effect that an element has when it is named. */

import { addLayer, isQuiet } from "./surface.js";

/**
 * The light on a pane of glass: a broad band and a thin one. White alone does not
 * show on a light element, so two tones of the theme are at its edges.
 */
const glint = "linear-gradient(110deg,transparent 28%,color-mix(in oklab,var(--tone-2,#38f) 30%,transparent) 41%,#fff9 48% 50%,#fff2 56%,#fff6 59%,color-mix(in oklab,var(--tone-9,#d4e) 28%,transparent) 63%,transparent 74%)";

/**
 * Lets a glint of light, as on glass, run over an element as the pointer comes
 * in. A disabled or busy one has none, and nothing moves when the
 * reader asks for reduced motion. Returns how to stop.
 *
 * @example
 * const stop = shine(button);
 */
export function shine(element: HTMLElement): () => void {
    let layer: HTMLElement | undefined;

    /** Draws the band once, and takes it away at its end. */
    const enter = (): void => {
        if (layer || isQuiet(element)) return;

        layer = addLayer(element);
        const band = document.createElement("span");
        band.style.cssText = `position:absolute;inset:0;background:${glint}`;
        layer.append(band);
        band.animate(
            { translate: ["-100%", "100%"] },
            { duration: 1600, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" },
        ).onfinish = leave;
    };

    /** Takes the band away. */
    const leave = (): void => {
        layer?.remove();
        layer = undefined;
    };
    element.addEventListener("pointerenter", enter);

    return () => {
        element.removeEventListener("pointerenter", enter);
        leave();
    };
}
