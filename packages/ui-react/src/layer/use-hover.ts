/** Opening a layer while the pointer is on its control, after a short wait. */

import { useEffect, useLayoutEffect, useRef, type PointerEvent } from "react";

/** What `useHover` gives. */
export type HoverType = {
    /**
     * The handlers of the control, and of the layer too when the pointer may go
     * from one to the other.
     */
    readonly handlers: {
        /** Asks to open, after the wait. */
        readonly onPointerEnter: (event: PointerEvent) => void;
        /** Asks to close, after the wait. */
        readonly onPointerLeave: (event: PointerEvent) => void;
    };
    /** Asks to open or close at once, as for focus. */
    readonly ask: (open: boolean) => void;
};

/**
 * Asks to open a layer when the pointer has been on its control for a while, and
 * to close it when the pointer has been away for a while.
 *
 * The wait to close gives time to cross the gap between the control and the
 * layer. A finger does not hover, so a touch does nothing. When a wait is over,
 * the `onOpenChange` of the latest render runs.
 *
 * @example
 * const { handlers } = useHover({
 *     onOpenChange: setOpen,
 *     openDelay: 300,
 *     closeDelay: 100,
 * });
 *
 * return <span {...handlers}>Save</span>;
 * @see {@link usePopup} Shows the layer.
 */
export function useHover(input: {
    /** Runs with whether the layer is to be open. */
    readonly onOpenChange: (open: boolean) => void;
    /** The wait before it opens, in milliseconds. */
    readonly openDelay: number;
    /** The wait before it closes, in milliseconds. */
    readonly closeDelay: number;
}): HoverType {
    // Read when it asks, which may be some renders after the pointer moved.
    const latest = useRef(input);
    useLayoutEffect(() => {
        latest.current = input;
    });

    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(
        () => () => {
            clearTimeout(timer.current);
        },
        [],
    );

    /** Asks after a wait, in place of what was asked before. */
    const askLater = (open: boolean, event: PointerEvent): void => {
        if (event.pointerType === "touch") return;

        clearTimeout(timer.current);
        timer.current = setTimeout(
            () => {
                latest.current.onOpenChange(open);
            },
            open ? input.openDelay : input.closeDelay,
        );
    };

    return {
        handlers: {
            onPointerEnter(event) {
                askLater(true, event);
            },
            onPointerLeave(event) {
                askLater(false, event);
            },
        },
        ask(open) {
            clearTimeout(timer.current);
            latest.current.onOpenChange(open);
        },
    };
}

/**
 * Whether the keyboard focus is in `element`, or on it. A layer that opens on hover
 * and on focus stays while it is.
 *
 * @example
 * if (!holdsVisibleFocus(event.currentTarget)) handlers.onPointerLeave(event);
 * @see {@link useHover}
 */
export function holdsVisibleFocus(element: Element): boolean {
    return element.matches(":focus-visible, :has(:focus-visible)");
}
