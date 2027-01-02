/** Where a control was pressed last, for a layer that grows out of that point. */

import { useLayoutEffect, useRef, type RefObject } from "react";

/** A point of an element, in pixels from its top left. */
export type PressPointType = {
    /** The distance from the left of the element. */
    readonly left: number;
    /** The distance from the top of the element. */
    readonly top: number;
};

/**
 * Keeps where the pointer last went down on a control, and forgets it for a key.
 * The layer forgets it too as it closes, by a `current` of `undefined`.
 *
 * @example
 * const pressed = usePressPoint(button);
 * @see {@link usePopup} Grows a layer out of it.
 */
export function usePressPoint(
    control: Element | null,
): RefObject<PressPointType | undefined> {
    const pressed = useRef<PressPointType | undefined>(undefined);
    useLayoutEffect(() => {
        if (control === null) return undefined;

        /** Keeps the point of a press, and forgets it for a key. */
        const onInput = (event: Event): void => {
            const box = control.getBoundingClientRect();
            pressed.current =
                event instanceof PointerEvent
                    ? {
                          left: event.clientX - box.left,
                          top: event.clientY - box.top,
                      }
                    : undefined;
        };
        control.addEventListener("pointerdown", onInput);
        control.addEventListener("keydown", onInput);

        return () => {
            control.removeEventListener("pointerdown", onInput);
            control.removeEventListener("keydown", onInput);
        };
    }, [control]);

    return pressed;
}
