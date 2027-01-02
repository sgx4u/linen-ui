/**
 * What the Dismiss and Focus trap tests share: adding the listeners of a
 * binding, elements, a Tab, and one cleanup after each test.
 */

import { afterEach } from "vitest";
import type { PartBindingsType } from "../define-behavior.js";

const cleanups: (() => void)[] = [];

afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
    document.body.replaceChildren();
    document.body.style.margin = "";
    document.documentElement.removeAttribute("inert");
    document.head.removeAttribute("inert");
    document.body.removeAttribute("inert");
    window.scrollTo(0, 0);
    document.getSelection()?.removeAllRanges();
});

/** Adds the listeners to `target` and returns their remover. */
export function listen(
    bindings: PartBindingsType,
    target: Document = document,
): () => void {
    for (const [type, listener] of Object.entries(bindings.listeners)) {
        target.addEventListener(type, listener);
    }

    return () => {
        for (const [type, listener] of Object.entries(bindings.listeners)) {
            target.removeEventListener(type, listener);
        }
    };
}

/**
 * Adds the listeners until the end of the test, which also stops the binding.
 * The function returned only removes the listeners, leaving the binding held.
 */
export function listenForTest(
    bindings: PartBindingsType,
    target: Document = document,
): () => void {
    const off = listen(bindings, target);
    cleanups.push(() => {
        off();
        bindings.stop();
    });

    return off;
}

/** Appends an element with the given markup to the parent. */
export function appendElement<Tag extends keyof HTMLElementTagNameMap>(
    tag: Tag,
    parent: Node = document.body,
    html = "",
): HTMLElementTagNameMap[Tag] {
    const element = document.createElement(tag);
    element.innerHTML = html;
    parent.appendChild(element);

    return element;
}

/** Waits 60 ms, long enough for what a Behavior does a little later. */
export const waitForPendingWork = (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, 60));

/** Sends a Tab keydown to the document, with Shift when asked. */
export function tab(shiftKey = false): void {
    document.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Tab",
            shiftKey,
            bubbles: true,
            cancelable: true,
        }),
    );
}
