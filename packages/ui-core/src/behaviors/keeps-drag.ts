/** Which controls a drag of the box around them leaves alone. */

import { editableSelector } from "./focusable.js";

/**
 * Whether a drag that starts on `target` belongs to a control there: a field, in
 * which it selects text, a slider, or an element with `data-swipe="off"`. What is
 * around such a control does not move with the pointer then.
 *
 * @example
 * box.addEventListener("pointerdown", ({ target }) => {
 *     if (!keepsDrag(target as Element)) startDrag();
 * });
 */
export function keepsDrag(target: Element): boolean {
    return (
        target.closest(
            `input, select, textarea, [role=slider], [data-swipe=off], ${editableSelector}`,
        ) !== null
    );
}
