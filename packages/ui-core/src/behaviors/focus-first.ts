/** Where focus goes in a layer that has no Focus trap. */

import { findControls } from "./focusable.js";
import { focusByKey } from "./list-keys.js";

/**
 * Moves focus to the first control inside `layer`, or to `layer` itself when it
 * holds none. A box that only scrolls is no control. The layer needs a `tabindex`
 * of -1 to take it.
 *
 * The page does not scroll to it.
 *
 * @example
 * popover.showPopover();
 * focusFirst(popover);
 * @see {@link focusTrap} Keeps focus inside a modal layer too.
 */
export function focusFirst(layer: HTMLElement): void {
    (findControls(layer)[0] ?? layer).focus({
        preventScroll: true,
    });
}

/** The controls that have no use of their own for an arrow key. */
const arrowFreeSelector = "a, button, input[type=checkbox]";

/**
 * Moves focus between the controls inside a native `popover` when the event is
 * the up or down arrow, Home or End.
 *
 * It does nothing with fewer than two controls, or when the key is of use where
 * it is pressed: in a field, in a layer inside this one, or in a control that has
 * handled it.
 *
 * @returns The control that has focus now, or `undefined` when nothing moved.
 * @example
 * popover.addEventListener("keydown", (event) => {
 *     focusStopByKey(event, popover);
 * });
 * @see {@link focusByKey} Moves between items you choose.
 */
export function focusStopByKey(
    event: KeyboardEvent,
    layer: HTMLElement,
): HTMLElement | undefined {
    const target = event.target as Element;
    if (
        event.defaultPrevented ||
        target.closest("[popover]") !== layer ||
        (target !== layer && !target.matches(arrowFreeSelector))
    ) {
        return undefined;
    }
    const stops = findControls(layer);

    return stops.length > 1 ? focusByKey(event, stops) : undefined;
}
