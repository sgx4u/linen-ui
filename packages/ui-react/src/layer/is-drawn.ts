import type { ReactNode } from "react";

/**
 * Tells whether a node was given for a Part. `undefined`, `null` and a boolean
 * are none, as in `footer={canSave && <Button />}`, and so are an empty text and
 * a list with nothing but these in it, such as the items of a list that is still
 * empty. The Part is then left out, and a screen reader finds no heading without
 * words.
 *
 * An element counts as given, also one that renders nothing.
 *
 * @example
 * isDrawn(false); // false
 * isDrawn(""); // false
 * isDrawn([false, null]); // false
 * isDrawn(0); // true
 */
export function isDrawn(node: ReactNode): boolean {
    return Array.isArray(node)
        ? node.some(isDrawn)
        : typeof node !== "boolean" && (node ?? "") !== "";
}
