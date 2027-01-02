/** Scrolling a box by dragging it with the mouse, as a finger does. */

import { keepsDrag } from "linen-ui";

/**
 * Lets the mouse drag a box that scrolls, until the function it returns runs.
 *
 * A finger already does this. While the mouse drags, the box does not snap, and
 * the click that ends a drag does not reach what is under it. A field, a slider or
 * an element with `data-swipe="off"` keeps a drag that starts on it.
 *
 * @returns A function that stops it.
 * @example
 * const stop = dragScroll(track);
 */
export function dragScroll(box: HTMLElement): () => void {
    const controller = new AbortController();
    const { signal } = controller;
    let from: { readonly x: number; readonly y: number } | null = null;
    let moved = false;

    /** Ends the drag, and lets the box snap to its nearest place. */
    function end(): void {
        from = null;
        box.style.removeProperty("scroll-snap-type");
        box.style.removeProperty("cursor");
    }

    box.addEventListener(
        "pointerdown",
        (event) => {
            moved = false;
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            if (keepsDrag(event.target as Element)) return;

            from = { x: event.clientX, y: event.clientY };
        },
        { signal },
    );
    box.addEventListener(
        "pointermove",
        (event) => {
            if (from === null) return;
            // The button was let go where the box could not hear it.
            if ((event.buttons & 1) === 0) {
                end();

                return;
            }

            const x = event.clientX - from.x;
            const y = event.clientY - from.y;
            // A click also moves the mouse a little.
            if (!moved && Math.hypot(x, y) < 5) return;

            if (!moved) box.setPointerCapture(event.pointerId);
            moved = true;
            box.style.scrollSnapType = "none";
            box.style.cursor = "grabbing";
            box.scrollBy({ left: -x, top: -y, behavior: "instant" });
            from = { x: event.clientX, y: event.clientY };
        },
        { signal },
    );
    box.addEventListener("pointerup", end, { signal });
    box.addEventListener("pointercancel", end, { signal });
    box.addEventListener(
        "click",
        (event) => {
            if (!moved) return;

            // Only this click: one made by a key has no press to reset it.
            moved = false;
            event.preventDefault();
            event.stopPropagation();
        },
        { signal, capture: true },
    );
    // A picture or a link would be dragged itself.
    box.addEventListener(
        "dragstart",
        (event) => {
            event.preventDefault();
        },
        { signal },
    );

    return () => {
        controller.abort();
        end();
    };
}
