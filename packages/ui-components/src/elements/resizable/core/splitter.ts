/**
 * Splitter moves the handle between two panels, by a drag and by the
 * keys of the window splitter pattern. Importing this module does no
 * work.
 */

import { isRtl } from "linen-ui";

/** What `bindSplitter` listens on and reports to. */
export type SplitterInputType = {
    /**
     * The handle. The element around it is the whole that is split, so give
     * that no padding.
     */
    readonly handle: HTMLElement;
    /** `row` puts the panels side by side, `column` one above the other. */
    readonly direction: "row" | "column";
    /** The size of the first panel now, in percent. */
    readonly value: () => number;
    /** The smallest size of the first panel, in percent. */
    readonly min: number;
    /** The largest size of the first panel, in percent. */
    readonly max: number;
    /** Called with the next size, held between `min` and `max`. */
    readonly onMove: (value: number) => void;
};

/** Percent an arrow key moves. */
const arrowStep = 1;
/** Percent Page Up and Page Down move. */
const pageStep = 10;

/**
 * Moves the handle between two panels by a drag and by the keys.
 *
 * The arrow keys along the direction move it one percent, Page Up and Page
 * Down ten, and Home and End to the limits. In a row that reads right to
 * left, the arrows and the drag follow the panels. Only the primary button
 * drags. It changes nothing itself: `onMove` gets each size, to two decimals.
 * Give the handle `touch-action: none` in CSS, or the browser takes a drag by
 * touch for a scroll of the page.
 *
 * @returns A function that removes the listeners.
 * @example
 * let size = 50;
 * handle.style.touchAction = "none";
 * const stop = bindSplitter({
 *     handle,
 *     direction: "row",
 *     value: () => size,
 *     min: 20,
 *     max: 80,
 *     onMove: (next) => {
 *         size = next;
 *         first.style.width = `${next}%`;
 *     },
 * });
 */
export function bindSplitter(input: SplitterInputType): () => void {
    const { handle, direction, value, min, max, onMove } = input;
    const isRow = direction === "row";
    let drag: { point: number; value: number; perPixel: number } | undefined;

    /** Reports a size, rounded and held between the limits. */
    const reportSize = (next: number): void => {
        onMove(Math.min(max, Math.max(min, Math.round(next * 100) / 100)));
    };
    /** Moves by the key pressed. */
    const onKeyDown = (event: KeyboardEvent): void => {
        // With one of these, an arrow is the browser's, as in Back.
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        const sign = isRow && isRtl(handle) ? -1 : 1;
        const moves: Readonly<Record<string, number>> = {
            [isRow ? "ArrowRight" : "ArrowDown"]: value() + arrowStep * sign,
            [isRow ? "ArrowLeft" : "ArrowUp"]: value() - arrowStep * sign,
            PageDown: value() + pageStep,
            PageUp: value() - pageStep,
            Home: min,
            End: max,
        };
        const next = moves[event.key];
        if (next === undefined) return;

        event.preventDefault();
        reportSize(next);
    };
    /** Starts a drag from where the handle is. */
    const onPointerDown = (event: PointerEvent): void => {
        if (event.button !== 0) return;

        // Drawn size, as the pointer's place is, so a scaled page drags true.
        const whole = (
            handle.parentElement ?? (handle.getRootNode() as ShadowRoot).host
        ).getBoundingClientRect();
        // Keeps the drag from selecting text, and with it from the focus a
        // press gives.
        event.preventDefault();
        handle.focus({ preventScroll: true });
        // Captured, so the drag goes on when the pointer leaves the handle.
        handle.setPointerCapture(event.pointerId);
        drag = {
            point: isRow ? event.clientX : event.clientY,
            value: value(),
            perPixel: isRow
                ? (isRtl(handle) ? -100 : 100) / whole.width
                : 100 / whole.height,
        };
    };
    /** Moves by how far the drag has gone. */
    const onPointerMove = (event: PointerEvent): void => {
        if (drag === undefined) return;

        const point = isRow ? event.clientX : event.clientY;
        reportSize(drag.value + (point - drag.point) * drag.perPixel);
    };
    /** Ends the drag. */
    const onRelease = (): void => {
        drag = undefined;
    };

    const listening = new AbortController();
    const { signal } = listening;
    handle.addEventListener("keydown", onKeyDown, { signal });
    handle.addEventListener("pointerdown", onPointerDown, { signal });
    handle.addEventListener("pointermove", onPointerMove, { signal });
    // Comes after a release and after a cancel.
    handle.addEventListener("lostpointercapture", onRelease, { signal });

    return () => {
        listening.abort();
    };
}
