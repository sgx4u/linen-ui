/** A finger that rests on an area, which asks for its menu as a right click does. */

/** How long a finger rests before it asks for the menu, in milliseconds. */
const holdTime = 500;
/** How far a resting finger may move, in pixels. */
const holdSlack = 10;

/** The presses that an area has taken, so an area around it leaves them alone. */
const taken = new WeakSet<Event>();

/**
 * Sends a `contextmenu` event to what a finger rests on, for the browsers that
 * send none, such as Safari on an iPhone.
 *
 * It asks once: a browser that sends the event itself before that ends the wait,
 * and one that sends it after that is not heard. The lift that follows presses
 * nothing. A finger that moves, scrolls or is lifted early asks for nothing, and
 * so does another kind of pointer.
 *
 * @returns How to stop waiting.
 * @example
 * area.addEventListener("pointerdown", (press) => {
 *     const stop = askOnLongPress(press);
 * });
 */
export function askOnLongPress(press: PointerEvent): () => void {
    const controller = new AbortController();
    if (press.pointerType !== "touch" || taken.has(press)) {
        return () => undefined;
    }

    taken.add(press);
    const options = { capture: true, signal: controller.signal };
    let asked: MouseEvent | undefined;
    const timer = setTimeout(() => {
        asked = new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            composed: true,
            clientX: press.clientX,
            clientY: press.clientY,
        });
        (press.target as Element).dispatchEvent(asked);
    }, holdTime);
    /** Lets go of the finger. */
    const stop = (): void => {
        clearTimeout(timer);
        controller.abort();
    };
    /** Lets go of a finger that has not asked yet. */
    const giveUp = (): void => {
        if (asked === undefined) stop();
    };

    addEventListener(
        "pointermove",
        ({ clientX, clientY }) => {
            const distance = Math.hypot(
                clientX - press.clientX,
                clientY - press.clientY,
            );
            if (distance > holdSlack) giveUp();
        },
        options,
    );
    addEventListener("pointerup", giveUp, options);
    addEventListener("pointercancel", giveUp, options);
    // Another finger, or the next press.
    addEventListener("pointerdown", stop, options);
    addEventListener("touchcancel", stop, options);
    addEventListener(
        "contextmenu",
        (event) => {
            if (event === asked) return;
            if (asked === undefined) {
                stop();

                return;
            }

            event.preventDefault();
            event.stopPropagation();
        },
        options,
    );
    addEventListener(
        "touchend",
        (event) => {
            // Without this the browser would click what is under the finger, and
            // the focus would leave the menu.
            event.preventDefault();
            stop();
        },
        { ...options, passive: false },
    );

    return stop;
}
