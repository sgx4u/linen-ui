/**
 * Tells the page's CSS when a person uses the pointer and not the keys. A
 * browser draws the focus outline of a `select` and of a text field for a press
 * of the mouse too, and CSS alone cannot tell the two apart.
 */

import { holdOne, type HoldType } from "./hold-one.js";

/** The keys that move the focus, or move inside what has it. */
const navigationKeys = /^(Tab|Arrow.+|Home|End|Page.+)$/;

/** The watch of each page that is watched now. */
const watches = new WeakMap<Document, HoldType>();

/**
 * Puts `data-pointer-input` on the root element of the page from a press of the
 * mouse, a finger or a pen until the next key that navigates. The theme draws no
 * focus outline while it is there, and classes that start with
 * `in-data-pointer-input:` apply. Without this function the outline shows as the
 * browser does it.
 *
 * Several callers may watch one page: it has one set of listeners, which go when
 * the last caller stops.
 *
 * @returns A function that stops it. A second call does nothing.
 * @example
 * const stop = watchPointerFocus(document);
 */
export function watchPointerFocus(page: Document): () => void {
    return holdOne(watches, page, startWatch);
}

/** Adds the listeners of a page, and returns what takes them and the mark away. */
function startWatch(page: Document): () => void {
    const root = page.documentElement;
    /** Marks the page. */
    const onPointerDown = (): void => {
        root.setAttribute("data-pointer-input", "");
    };
    /** Takes the mark away, before the key moves the focus. */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (navigationKeys.test(event.key)) {
            root.removeAttribute("data-pointer-input");
        }
    };
    const listening = new AbortController();
    const options = { capture: true, signal: listening.signal };
    page.addEventListener("pointerdown", onPointerDown, options);
    page.addEventListener("keydown", onKeyDown, options);

    return () => {
        listening.abort();
        root.removeAttribute("data-pointer-input");
    };
}
