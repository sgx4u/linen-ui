/** A drag of the pointer, from the press that starts it. */

/**
 * Follows the pointer of a press on `element` until it is let go of. `move`
 * gets the distance from the press, and `end` runs once.
 */
export function followPointer(
    element: HTMLElement,
    press: PointerEvent,
    move: (dx: number, dy: number) => void,
    end: () => void,
): void {
    const done = new AbortController();
    const { signal } = done;
    element.setPointerCapture(press.pointerId);
    element.addEventListener(
        "pointermove",
        (event) => {
            move(event.clientX - press.clientX, event.clientY - press.clientY);
        },
        { signal },
    );
    // Also after `pointerup` and `pointercancel`.
    element.addEventListener(
        "lostpointercapture",
        () => {
            done.abort();
            end();
        },
        { signal },
    );
}
