/**
 * Tells when a `position: sticky` box is held at its edge, which
 * CSS does not report in every browser. Importing this module does no
 * work.
 */

import { flattenedParent } from "linen-ui";

/**
 * Tells when a `position: sticky` box is held at its edge.
 *
 * Watches `sentinel`, a mark beside the sticky box on the side of `edge`.
 * The box is stuck while the mark is past that edge, inside the padding, of
 * the nearest element that scrolls, or of the page. As in CSS, one with
 * `overflow: hidden` scrolls too, by script. For a box that is held away from
 * the edge, as with `top: 64px`, give that `offset`. A box that is not drawn is
 * not stuck. The padding is read once, at the start.
 * `onChange` is called with the first reading and with each change.
 *
 * @returns A function that stops watching.
 * @example
 * const stop = watchStuck({
 *     sentinel,
 *     edge: "top",
 *     onChange: (held) => {
 *         header.toggleAttribute("data-stuck", held);
 *     },
 * });
 */
export function watchStuck(input: {
    /** The mark beside the sticky box. */
    readonly sentinel: Element;
    /** The edge the box sticks to. */
    readonly edge: "top" | "bottom";
    /**
     * How far inside the edge the mark is when the box gets held, in pixels.
     *
     * @defaultValue `0`
     */
    readonly offset?: number;
    /** Called with whether the box is stuck. */
    readonly onChange: (stuck: boolean) => void;
}): () => void {
    const { sentinel, edge, offset = 0, onChange } = input;
    const scroller = findScroller(sentinel);
    // A sticky box is held inside the padding of the element that scrolls. The
    // part of a pixel is left out, or a mark at rest would lie past the edge.
    const padding =
        scroller === null
            ? 0
            : Number.parseFloat(
                  getComputedStyle(scroller).getPropertyValue(
                      `padding-${edge}`,
                  ),
              );
    const inset = Math.floor(padding + offset);
    let last: boolean | undefined;

    const observer = new IntersectionObserver(
        (entries) => {
            const entry = entries.at(-1) as IntersectionObserverEntry;
            const mark = entry.boundingClientRect;
            const view = entry.rootBounds as DOMRectReadOnly;
            // A mark that is not drawn, or that left by the other edge, has not
            // stuck the box.
            const next =
                !entry.isIntersecting &&
                sentinel.getClientRects().length > 0 &&
                (edge === "top"
                    ? mark.top < view.top
                    : mark.bottom > view.bottom);
            if (next === last) return;

            last = next;
            onChange(next);
        },
        {
            root: scroller ?? document,
            threshold: 1,
            // Reaches past the other edge, so a jump over the whole view is
            // seen, and past the sides, so a mark wider than the view fits. A
            // region stops at a whole pixel, so its last mark may lie a part
            // of one below it.
            rootMargin:
                edge === "top"
                    ? `${String(-inset)}px 1000000px 1000000px`
                    : `1000000px 1000000px ${String(1 - inset)}px`,
        },
    );
    observer.observe(sentinel);
    // To the observer, not drawn and past the edge are one state, so a mark
    // that is shown again past the edge is read anew.
    const resizeObserver = new ResizeObserver(() => {
        observer.unobserve(sentinel);
        observer.observe(sentinel);
    });
    resizeObserver.observe(sentinel);

    return () => {
        observer.disconnect();
        resizeObserver.disconnect();
    };
}

/**
 * The nearest element around `element` that scrolls, or null for the document.
 * What `overflow` says on `html` scrolls the document, and so does what it says
 * on `body` when `html` says nothing.
 */
function findScroller(element: Element): Element | null {
    const { body, documentElement } = document;
    const page =
        getComputedStyle(documentElement).overflow === "visible"
            ? body
            : documentElement;
    let node = flattenedParent(element);

    while (
        node !== null &&
        (node === page ||
            node.nodeType !== 1 ||
            !/auto|scroll|hidden/.test(
                getComputedStyle(node as Element).overflow,
            ))
    ) {
        node = flattenedParent(node);
    }

    return node as Element | null;
}
