/** An effect that an element has when it is named. */

import { addLayer, isQuiet } from "./surface.js";

/**
 * Lets a beam of light run around the border of an element without an end, in the
 * colors of the theme. It rests while the element is out of view. An element that
 * is disabled or busy when this is called gets none, nor one whose reader asks for
 * reduced motion. Returns how to stop.
 *
 * @example
 * const stop = beam(card);
 */
export function beam(element: HTMLElement): () => void {
    if (isQuiet(element)) return () => undefined;

    const { borderTopWidth, borderTopLeftRadius } = getComputedStyle(element);
    const layer = addLayer(element);
    // Only the border is left of the layer, so the beam shows nowhere else.
    layer.style.inset = `-${borderTopWidth}`;
    layer.style.padding = "2px";
    layer.style.mask = "linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)";
    const light = document.createElement("span");
    light.style.cssText = `position:absolute;width:7rem;aspect-ratio:1;background:linear-gradient(to left,var(--secondary,#38f),var(--primary,#fff),transparent);offset-path:rect(0 auto auto 0 round ${borderTopLeftRadius});offset-anchor:90% 50%`;
    layer.append(light);
    const run = light.animate(
        { offsetDistance: ["0%", "100%"] },
        { duration: 6000, iterations: Infinity },
    );
    const view = new IntersectionObserver((entries) => {
        if ((entries.at(-1) as IntersectionObserverEntry).isIntersecting)
            run.play();
        else run.pause();
    });
    view.observe(element);

    return () => {
        view.disconnect();
        layer.remove();
    };
}
