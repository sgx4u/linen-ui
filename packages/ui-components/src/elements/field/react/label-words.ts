/**
 * What the labels of the page say of a control. They are drawn outside it, so
 * they change without a render of the control.
 */

import { useSyncExternalStore } from "react";
import { nameOf } from "linen-ui/react";

/** What runs on a change of a label. One observer serves every control. */
const listeners = new Set<() => void>();
let changes: MutationObserver | undefined;

/** Whether a node is an element that is a label or has one in it. */
function hasLabel(node: Node): boolean {
    return (
        node instanceof Element &&
        (node.matches("label") || node.querySelector("label") !== null)
    );
}

/** Whether a change of the page is one of a label. */
function isOfLabel({ target, addedNodes, removedNodes }: MutationRecord) {
    const element = target instanceof Element ? target : target.parentElement;

    return (
        element?.closest("label") != null ||
        [...addedNodes, ...removedNodes].some(hasLabel)
    );
}

/** Runs a function when a label of the page comes, goes or changes its words. */
function watchLabels(onChange: () => void): () => void {
    listeners.add(onChange);
    if (changes === undefined) {
        changes = new MutationObserver((records) => {
            if (!records.some(isOfLabel)) return;

            for (const listener of listeners) listener();
        });
        changes.observe(document, {
            subtree: true,
            childList: true,
            characterData: true,
            attributeFilter: ["for"],
        });
    }

    return () => {
        listeners.delete(onChange);
        if (listeners.size > 0) return;

        changes?.disconnect();
        changes = undefined;
    };
}

/** Listens to nothing. */
function neverChanges(): () => void {
    return () => undefined;
}

/**
 * Gives what `read` finds in the labels of the page, and draws again when that is
 * something else. It is `undefined` on the server.
 *
 * @example
 * const hasLabel = useLabels(() => button?.labels.length !== 0) ?? true;
 */
export function useLabels<Value extends string | boolean>(
    read: () => Value | undefined,
): Value | undefined {
    return useSyncExternalStore(watchLabels, read, () => undefined);
}

/**
 * Reads the name of a control at each render, for the layer that it opens. A
 * `nameOf` in the render itself is kept by the React Compiler.
 *
 * @example
 * const layerName = useNameOf(button) || placeholder;
 */
export function useNameOf(control: HTMLElement | null): string {
    return useSyncExternalStore(
        neverChanges,
        () => nameOf(control),
        () => "",
    );
}
