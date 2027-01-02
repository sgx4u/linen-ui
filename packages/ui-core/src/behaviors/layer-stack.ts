/**
 * Open layers, from bottom to top. Dismiss and Focus trap share one stack, so
 * only the top layer closes, and only the top layer with a trap keeps Tab. The
 * caller creates it and passes it in. This module only reads the tree to order
 * nested layers.
 */

import { composedContains } from "./focusable.js";

/** The open layers in order, which says which one is on top. */
export type LayerStackType = {
    /**
     * Stacks a layer for an owner. A new layer goes on top, unless it contains a
     * stacked layer: then it goes right below the lowest one it
     * contains, so a nested layer stays above the layer around it
     * whichever was stacked first. A layer already stacked keeps its
     * place, and the owner is added to the ones that hold it.
     */
    add(layer: HTMLElement, owner?: object): void;
    /**
     * Lets an owner go of a layer. The layer leaves the stack when its
     * last owner lets go. An owner that does not hold it changes nothing.
     * With no owner, the layer leaves the stack whoever holds it.
     */
    remove(layer: HTMLElement, owner?: object): void;
    /**
     * True for the topmost layer that is still in the page. A layer that only
     * Focus trap holds does not cover the layer it is inside: it has no way to
     * close, so it would keep that one from closing.
     */
    isTop(layer: HTMLElement): boolean;
};

/**
 * The stacked layers of each stack made here, bottom to top. Focus trap
 * reads it to find the top modal layer. A stack that was not made here is
 * not in it.
 */
const layerReaders = new WeakMap<
    LayerStackType,
    () => readonly HTMLElement[]
>();

/**
 * The layers of a stack from bottom to top, or `undefined` for a stack
 * that `createLayerStack` did not make. Not part of the public API.
 */
export function stackedLayers(
    stack: LayerStackType,
): readonly HTMLElement[] | undefined {
    return layerReaders.get(stack)?.();
}

/**
 * What Focus trap holds on a layer in a stack, next to Dismiss. Not part of the
 * public API.
 */
export const trapOwner = {};

/** The owner of a call that names none. */
const anonymousOwner = {};

/**
 * Creates an empty stack.
 *
 * A layer can be held by several owners, such as Dismiss and Focus trap on
 * one dialog, in either order. It stays stacked until each of them lets go.
 * An `add` that names no owner adds one shared owner, and a `remove` that
 * names no owner takes the layer out whoever holds it.
 *
 * @example
 * const stack = createLayerStack();
 * stack.add(layer);
 * stack.isTop(layer); // true while `layer` is in the page
 * stack.remove(layer);
 * @see {@link dismiss} Closes the top layer.
 * @see {@link focusTrap} Keeps focus in the top layer with a trap.
 */
export function createLayerStack(): LayerStackType {
    const layers: {
        readonly layer: HTMLElement;
        readonly owners: Set<object>;
    }[] = [];

    const stack: LayerStackType = {
        /** Adds the owner, and stacks a new layer below what it contains. */
        add(layer: HTMLElement, owner: object = anonymousOwner): void {
            const entry = layers.find((item) => item.layer === layer);
            if (entry !== undefined) {
                entry.owners.add(owner);
                return;
            }

            const inner = layers.findIndex((item) =>
                composedContains(layer, item.layer),
            );
            const at = inner === -1 ? layers.length : inner;
            layers.splice(at, 0, { layer, owners: new Set([owner]) });
        },
        /** Drops the owner, or all of them, and an unowned layer. */
        remove(layer: HTMLElement, owner?: object): void {
            const index = layers.findIndex((item) => item.layer === layer);
            if (index === -1) return;

            const entry = layers[index]!;
            if (owner === undefined) entry.owners.clear();
            else entry.owners.delete(owner);
            if (entry.owners.size === 0) layers.splice(index, 1);
        },
        /** True for the last layer that covers `layer`, or is it. */
        isTop(layer: HTMLElement): boolean {
            const covering = layers.filter(
                (item) =>
                    // A layer taken out of the page without `stop()` is not.
                    item.layer.isConnected &&
                    (item.layer === layer ||
                        item.owners.size > 1 ||
                        !item.owners.has(trapOwner) ||
                        !composedContains(layer, item.layer)),
            );

            return covering.at(-1)?.layer === layer;
        },
    };
    layerReaders.set(stack, () => layers.map((item) => item.layer));

    return stack;
}
