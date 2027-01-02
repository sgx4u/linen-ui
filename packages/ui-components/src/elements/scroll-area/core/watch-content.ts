/** Watches what a scrolling region holds. */

import { isShadowRoot } from "linen-ui";

/**
 * Calls `onChange` when the region or a child of it changes size, when its
 * text, its elements or their attributes change, and when a picture in it has
 * loaded. A Node of a Page document in it counts as a child.
 *
 * @returns A function that stops watching.
 */
export function watchContent(
    region: HTMLElement,
    onChange: () => void,
): () => void {
    const resizeObserver = new ResizeObserver(onChange);
    const mutationObserver = new MutationObserver((records) => {
        for (const { target, addedNodes, removedNodes } of records) {
            if (target !== region && !isAroundNode(target)) continue;

            for (const node of removedNodes) {
                for (const child of sizedIn(node)) {
                    resizeObserver.unobserve(child);
                }
            }
            for (const node of addedNodes) {
                for (const child of sizedIn(node)) {
                    resizeObserver.observe(child);
                }
            }
        }
        onChange();
    });

    resizeObserver.observe(region);
    for (const node of region.children) {
        for (const child of sizedIn(node)) resizeObserver.observe(child);
    }
    const root = region.getRootNode();
    // What is slotted into a region in a shadow root lies in the host.
    for (const node of isShadowRoot(root) ? [region, root.host] : [region]) {
        mutationObserver.observe(node, {
            attributes: true,
            childList: true,
            subtree: true,
            characterData: true,
        });
    }
    // A picture that loads in a link or in a box of a fixed height changes no
    // child's size. Its `load` does not bubble, so it is caught on the way in.
    region.addEventListener("load", onChange, true);

    return () => {
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        region.removeEventListener("load", onChange, true);
    };
}

/** True for the element that `renderPage` puts around a Node, which has no box. */
function isAroundNode(node: Node): boolean {
    return isElement(node) && node.hasAttribute("data-ui-node");
}

/** The elements of `node` that have a size: itself, or those of a Node. */
function sizedIn(node: Node): Element[] {
    if (!isElement(node)) return [];

    return isAroundNode(node) ? [...node.children].flatMap(sizedIn) : [node];
}

/** True for an element, of any window. */
function isElement(node: Node): node is Element {
    return node.nodeType === 1;
}
