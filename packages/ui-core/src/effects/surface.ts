/** What the effects of a press and of the pointer share. */

/**
 * Tells whether an effect has to leave an element alone: it is disabled or busy,
 * or the reader asks for reduced motion.
 *
 * @example
 * if (isQuiet(button)) return;
 */
export function isQuiet(element: HTMLElement): boolean {
    return (
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        element.matches(":disabled, [aria-disabled=true], [aria-busy=true]")
    );
}

/**
 * Adds a layer over an element for an effect to draw on. It cuts off what goes
 * over the corners, takes no press and is skipped by a screen reader. The effect
 * removes it.
 *
 * @example
 * const layer = addLayer(button);
 */
export function addLayer(element: HTMLElement): HTMLElement {
    if (getComputedStyle(element).position === "static") {
        element.style.position = "relative";
    }

    const layer = document.createElement("span");
    layer.ariaHidden = "true";
    layer.style.cssText = "position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none";
    element.append(layer);

    return layer;
}
