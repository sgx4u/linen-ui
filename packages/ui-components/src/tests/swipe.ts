import { act } from "react";

/** One place a finger is at, in pixels from where it came down. */
export type SwipeStepType = readonly [x: number, y: number];

/**
 * Sends one event of a finger to an element, and says whether the page may still
 * scroll by it.
 */
export function touch(
    on: Element,
    type: "touchstart" | "touchmove" | "touchend" | "touchcancel",
    places: readonly SwipeStepType[] = [],
): boolean {
    const touches = places.map(
        ([x, y], identifier) =>
            new Touch({
                identifier,
                target: on,
                clientX: 100 + x,
                clientY: 100 + y,
            }),
    );

    let scrolls = true;
    act(() => {
        scrolls = on.dispatchEvent(
            new TouchEvent(type, {
                bubbles: true,
                cancelable: true,
                touches,
            }),
        );
    });

    return scrolls;
}

/** Puts a finger down, moves it over the steps, waits there and lets it go. */
export async function swipe(
    on: Element,
    steps: readonly SwipeStepType[],
    wait = 0,
): Promise<void> {
    touch(on, "touchstart", [[0, 0]]);
    for (const step of steps) {
        touch(on, "touchmove", [step]);
        await new Promise((resolve) => {
            setTimeout(resolve, 20);
        });
    }
    await new Promise((resolve) => {
        setTimeout(resolve, wait);
    });
    touch(on, "touchend");
}
