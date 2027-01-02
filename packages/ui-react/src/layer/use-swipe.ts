/** Dragging a layer away with a finger. */

import { useEffect, useRef } from "react";
import { keepsDrag } from "@linen-ui/core";

/** Where a finger can drag a layer to. */
export type SwipeDirectionType = "up" | "down" | "left" | "right";

/** How far a layer has to be dragged to let it go, as a part of its size. */
const farEnough = 0.4;
/** How fast it has to be dragged to let it go before that, in pixels per millisecond. */
const fastEnough = 0.5;
/** How long a finger can rest before it is no throw any more, in milliseconds. */
const rested = 100;
/** How far a finger moves before it is known which way it goes, in pixels. */
const certain = 8;

/**
 * Lets a finger drag an element away. It follows the finger in the directions
 * given, goes back when it is let go of early, and is swiped away when it was
 * dragged far or fast enough.
 *
 * A box inside that can still scroll that way scrolls instead, and a field or a
 * slider keeps the finger for itself. The element, or a box inside with that
 * content, can have `data-swipe="off"` to be left alone.
 *
 * @example
 * useSwipe({ element: sheet, directions: ["right"], onSwipe: close });
 */
export function useSwipe(input: {
    /** The element to drag, or `null` before it is drawn. */
    readonly element: HTMLElement | null;
    /** Where it can be dragged to. With none, a finger does not move it. */
    readonly directions: readonly SwipeDirectionType[];
    /**
     * Runs when it is swiped away, with the direction. It stays where the finger
     * left it when this returns `true`, and otherwise its own style moves it on.
     */
    readonly onSwipe: (direction: SwipeDirectionType) => boolean | void;
}): void {
    const { element } = input;
    const latest = useRef(input);
    useEffect(() => {
        latest.current = input;
    });

    useEffect(() => {
        if (element === null) return undefined;

        const listening = new AbortController();
        const { signal } = listening;
        let start: Touch | undefined;
        let direction: SwipeDirectionType | undefined;
        // Both are written when the drag starts, before anything reads them.
        let distance: number;
        let last: { distance: number; time: number; speed: number };

        /** Forgets the finger, and gives the element its own motion back. */
        const letGo = (): void => {
            start = direction = undefined;
            element.style.transition = "";
        };

        element.addEventListener(
            "touchstart",
            ({ touches, target }) => {
                // A second finger ends the drag where the element started.
                if (direction !== undefined) element.style.translate = "";
                letGo();
                // A layer inside this one is dragged by itself.
                const layer = (target as Element).closest("dialog, [popover]");
                // Two fingers zoom, and a field or a slider keeps the finger.
                if (
                    touches.length === 1 &&
                    (layer === null || layer.contains(element)) &&
                    !keepsDrag(target as Element)
                ) {
                    start = touches[0];
                }
            },
            { signal, passive: true },
        );
        element.addEventListener(
            "touchmove",
            (event) => {
                const touch = event.touches[0];
                if (start === undefined || touch === undefined) return;

                const x = touch.clientX - start.clientX;
                const y = touch.clientY - start.clientY;
                if (direction === undefined) {
                    if (Math.max(Math.abs(x), Math.abs(y)) < certain) return;

                    direction = directionOf(x, y);
                    if (
                        !latest.current.directions.includes(direction) ||
                        !event.cancelable ||
                        scrolls(start.target as Element, element, direction)
                    ) {
                        letGo();
                        return;
                    }

                    last = { distance: 0, time: event.timeStamp, speed: 0 };
                    element.style.transition = "none";
                }

                // Neither the page nor a box around it scrolls meanwhile.
                event.preventDefault();
                const across = direction === "left" || direction === "right";
                const way = direction === "left" || direction === "up" ? -1 : 1;
                distance = Math.max(0, (across ? x : y) * way);
                const time = event.timeStamp - last.time;
                if (time > 0) {
                    last = {
                        distance,
                        time: event.timeStamp,
                        speed: (distance - last.distance) / time,
                    };
                }
                element.style.translate = across
                    ? `${distance * way}px 0`
                    : `0 ${distance * way}px`;
            },
            { signal, passive: false },
        );
        element.addEventListener(
            "touchend",
            ({ timeStamp }) => {
                const way = direction;
                letGo();
                if (way === undefined) return;

                const size =
                    way === "left" || way === "right"
                        ? element.offsetWidth
                        : element.offsetHeight;
                const thrown =
                    last.speed > fastEnough && timeStamp - last.time < rested;
                const away = distance > size * farEnough || thrown;
                if (!away || latest.current.onSwipe(way) !== true) {
                    element.style.translate = "";
                }
            },
            { signal },
        );
        element.addEventListener(
            "touchcancel",
            () => {
                letGo();
                element.style.translate = "";
            },
            { signal },
        );

        return () => {
            listening.abort();
        };
    }, [element]);
}

/** The direction a finger went. */
function directionOf(x: number, y: number): SwipeDirectionType {
    if (Math.abs(x) > Math.abs(y)) return x > 0 ? "right" : "left";

    return y > 0 ? "down" : "up";
}

/** Whether a box between the finger and the layer can still scroll that way. */
function scrolls(
    from: Element,
    layer: Element,
    direction: SwipeDirectionType,
): boolean {
    for (
        let box: Element | null = from;
        box !== null;
        box = box === layer ? null : box.parentElement
    ) {
        const {
            overflowX,
            overflowY,
            direction: reads,
        } = getComputedStyle(box);
        const across = direction === "left" || direction === "right";
        if (!/auto|scroll/.test(across ? overflowX : overflowY)) continue;

        // A finger that goes down shows what is above.
        const before = across ? Math.abs(box.scrollLeft) : box.scrollTop;
        const room = across
            ? box.scrollWidth - box.clientWidth
            : box.scrollHeight - box.clientHeight;
        const backwards = across
            ? (direction === "right") !== (reads === "rtl")
            : direction === "down";
        if (backwards ? before > 0 : room - before > 1) return true;
    }

    return false;
}
