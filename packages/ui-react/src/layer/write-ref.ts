/** Giving an element to a ref of either kind. */

import type { Ref } from "react";

/**
 * Writes the node to one ref and returns how to undo it: the cleanup a
 * callback ref returned, or else a write of `null`.
 */
export function writeRef<Target extends HTMLElement>(
    ref: NonNullable<Ref<Target>>,
    node: Target | null,
): () => void {
    if (typeof ref === "function") return ref(node) ?? (() => ref(null));

    ref.current = node;

    return () => {
        ref.current = null;
    };
}
