/** Tells whether what has the focus keeps the keys of the browser's Back. */

/**
 * Whether an arrow key with Alt is taken, which goes back and forward in most
 * browsers. The events are made, so the page of the tests stays.
 */
export function takesAltArrows(): boolean {
    return ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].some(
        (key) =>
            !(document.activeElement as Element).dispatchEvent(
                new KeyboardEvent("keydown", {
                    key,
                    altKey: true,
                    bubbles: true,
                    cancelable: true,
                }),
            ),
    );
}
