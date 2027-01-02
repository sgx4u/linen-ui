/**
 * Area selection picks items in a region: by a press, by a range, by a
 * rectangle dragged over empty space, and by the keys of a listbox.
 * Importing this module does no work.
 */

import { focusableSelector, isDrawn, isRtl, matchesKey } from "linen-ui";

/** What `bindAreaSelection` listens on and reports to. */
export type AreaSelectionInputType = {
    /**
     * The focusable element around the items. An item is an element with
     * its id in `data-area-item`; one that is hidden counts as not on the page.
     */
    readonly region: HTMLElement;
    /**
     * The element that shows the rectangle of a drag: `hidden`, absolute and a
     * child of the region, which is its containing block. Without it nothing is
     * drawn.
     */
    readonly box?: HTMLElement | undefined;
    /** The picked ids now. */
    readonly picked: () => readonly string[];
    /** Called with the next picked ids, in the order of the page. */
    readonly onPick: (ids: readonly string[]) => void;
    /** Called with the item the keys act on next. */
    readonly onCurrent: (id: string) => void;
};

/** One item of the region, as it is on the page when read. */
type AreaItemType = {
    /** The value of its `data-area-item`. */
    readonly id: string;
    /** The element that carries the id. */
    readonly element: HTMLElement;
};

/** A press on empty space, which may become a drag. */
type DragType = {
    /** Where the press landed across, in the content of the region. */
    readonly x: number;
    /** Where the press landed down, in the content of the region. */
    readonly y: number;
    /** The ids picked at the press, which Escape puts back. */
    readonly before: readonly string[];
    /** Where the pointer is, in the window. */
    pointer: PointerEvent;
    /** True once the pointer has moved far enough to be a drag. */
    moved: boolean;
};

/** Pixels a pointer moves before a press is a drag. */
const dragStartDistance = 4;

/** An item, or a control, which keeps its own press. */
const itemOrControlSelector = `[data-area-item], ${focusableSelector}, label`;

/**
 * Finds where Down (`1`) or Up (`-1`) goes from the item at `at`: the item of the
 * next row that way whose middle is nearest across. At the last row it stays, and
 * with one row only, or no item to start from, it is the item after or before.
 */
function findInNextRow(
    items: readonly AreaItemType[],
    at: number,
    way: 1 | -1,
): number {
    const boxes = items.map(({ element }) => element.getBoundingClientRect());
    const from = boxes[at];
    if (from === undefined) return at + way;

    /** How far `box` is past `other`, below or above it. Boxes may touch. */
    const gap = (box: DOMRect, other: DOMRect, side: 1 | -1): number =>
        side === 1 ? box.top - other.bottom : other.top - box.bottom;
    /** Whether `box` is in a row past `other`. Half a pixel is a rounding. */
    const isPast = (box: DOMRect, other: DOMRect, side: 1 | -1): boolean =>
        gap(box, other, side) > -0.5;

    const beyond = boxes.filter((box) => isPast(box, from, way));
    if (beyond.length === 0) {
        const isOneRow = !boxes.some((box) =>
            isPast(box, from, way === 1 ? -1 : 1),
        );

        return isOneRow ? at + way : at;
    }

    const first = beyond.reduce((near, box) =>
        gap(box, from, way) < gap(near, from, way) ? box : near,
    );
    /** How far the middle of `box` is from the middle of the item, across. */
    const across = (box: DOMRect): number =>
        Math.abs(box.left + box.right - from.left - from.right);
    const nearest = beyond
        .filter((box) => !isPast(box, first, way))
        .reduce((near, box) => (across(box) < across(near) ? box : near));

    return boxes.indexOf(nearest);
}

/**
 * Lets a person pick the items of a region by press, range, drag and keys.
 *
 * A press picks an item, or drops one that is picked. With Shift it picks
 * the range from the item last pressed without Shift, in place of the other
 * picked items on the page. A mouse or a pen that drags from empty space
 * picks what the rectangle crosses, and adds to what is picked with Shift;
 * Escape puts back what was picked before. When the keyboard comes to the
 * region, its first picked item is current, or else its first. There the
 * arrows, Home and End move the current item, Space or Enter presses it, and
 * Control or Command with A picks all. Up and Down go to the nearest item of the
 * row above or below, and along the row when there is only one. Left and Right
 * follow a right-to-left region. A control inside the region keeps its own presses and keys. A
 * picked id that is not on the page stays, except in a drag without Shift. In a
 * disabled `fieldset`, or while the region has `aria-disabled="true"`, nothing
 * is picked, and after it the keys go on from the same item.
 *
 * Style the region `user-select: none`, or a press with Shift also selects the
 * text up to it.
 *
 * @returns A function that removes the listeners.
 * @example
 * // Each item has one value as its `id` and its `data-area-item`.
 * let ids: readonly string[] = [];
 * const stop = bindAreaSelection({
 *     region,
 *     picked: () => ids,
 *     onPick: (next) => (ids = next),
 *     onCurrent: (id) => region.setAttribute("aria-activedescendant", id),
 * });
 * @see bindShortcut, in `linen-ui`, for an action on a key combination.
 */
export function bindAreaSelection(input: AreaSelectionInputType): () => void {
    const { region, box: shown, picked, onPick, onCurrent } = input;
    let current: string | undefined;
    let anchor: string | undefined;
    let drag: DragType | undefined;

    /** Tells whether the region, or a `fieldset` around it, is disabled. */
    const isOff = (): boolean =>
        region.ariaDisabled === "true" ||
        region.closest("fieldset:disabled") !== null;
    /** Reads the items of the region that are drawn, in the order of the page. */
    const readItems = (): readonly AreaItemType[] =>
        [...region.querySelectorAll<HTMLElement>("[data-area-item]")]
            .filter(isDrawn)
            .map((element) => ({
                id: element.dataset.areaItem as string,
                element,
            }));
    /**
     * Reports the picked ids: those not on the page first, then those on it in
     * page order. Reports nothing when that is what is picked already.
     */
    const reportPicked = (
        items: readonly AreaItemType[],
        ids: Iterable<string>,
    ): void => {
        const wanted = new Set(ids);
        const shown = new Set(items.map((item) => item.id));
        const next = [
            ...[...wanted].filter((id) => !shown.has(id)),
            ...[...shown].filter((id) => wanted.has(id)),
        ];
        const now = picked();
        const same = next.every((id, at) => id === now[at]);
        if (same && next.length === now.length) return;

        onPick(next);
    };
    /** Makes an item current, scrolls it into view and reports it. */
    const makeCurrent = (item: AreaItemType): void => {
        current = item.id;
        item.element.scrollIntoView({ block: "nearest", inline: "nearest" });
        onCurrent(item.id);
    };
    /**
     * Picks or drops an item, or with `range` picks from the anchor to it, and
     * makes it current. Only a press without `range` moves the anchor.
     */
    const pressItem = (item: AreaItemType, range: boolean): void => {
        const items = readItems();
        const ids = new Set(picked());

        if (range) {
            const at = items.findIndex(({ id }) => id === item.id);
            const from = items.findIndex(({ id }) => id === anchor);
            const first = from === -1 ? at : Math.min(at, from);
            for (const { id } of items) ids.delete(id);
            for (const { id } of items.slice(first, Math.max(at, from) + 1)) {
                ids.add(id);
            }
        } else {
            if (!ids.delete(item.id)) ids.add(item.id);
            anchor = item.id;
        }

        reportPicked(items, ids);
        makeCurrent(item);
    };

    /** The nearest item or control of the region that an event is on. */
    const findItemOrControl = (event: Event): HTMLElement | undefined => {
        // The path goes into shadow roots, where `target` stops at the host.
        const path = event.composedPath() as HTMLElement[];

        return path
            .slice(0, path.indexOf(region))
            .find((node) => node.matches?.(itemOrControlSelector));
    };
    /** Presses the item that was clicked, unless a control in it was. */
    const onClick = (event: MouseEvent): void => {
        if (isOff()) return;

        const element = findItemOrControl(event);
        const id = element?.dataset.areaItem;
        if (element === undefined || id === undefined) return;

        pressItem({ id, element }, event.shiftKey);
    };

    /** Notes a mouse or pen press on empty space that may become a drag. */
    const onPointerDown = (event: PointerEvent): void => {
        if (event.button !== 0 || event.pointerType === "touch") return;
        if (isOff() || findItemOrControl(event) !== undefined) return;

        const box = region.getBoundingClientRect();
        drag = {
            x: event.clientX - box.left + region.scrollLeft,
            y: event.clientY - box.top + region.scrollTop,
            before: [...picked()],
            pointer: event,
            moved: false,
        };
    };
    /**
     * Keeps a drag from selecting text or dragging a picture away. The press
     * itself goes on, because it may be on a scrollbar.
     */
    const preventNativeDrag = (event: Event): void => {
        if (drag !== undefined) event.preventDefault();
    };
    /**
     * Shows the rectangle between two points of the window, as far as the region
     * shows it: a part outside would make the region scroll further.
     */
    const drawBox = (
        [left, right]: readonly [number, number],
        [top, bottom]: readonly [number, number],
    ): void => {
        if (shown === undefined) return;

        const { clientLeft, clientTop, clientWidth, clientHeight } = region;
        const box = region.getBoundingClientRect();
        const x = box.left + clientLeft;
        const y = box.top + clientTop;
        const fromX = Math.max(left - x, 0);
        const fromY = Math.max(top - y, 0);
        const toX = Math.min(right - x, clientWidth);
        const toY = Math.min(bottom - y, clientHeight);
        shown.style.left = `${String(fromX + region.scrollLeft)}px`;
        shown.style.top = `${String(fromY + region.scrollTop)}px`;
        shown.style.width = `${String(Math.max(toX - fromX, 0))}px`;
        shown.style.height = `${String(Math.max(toY - fromY, 0))}px`;
        shown.hidden = false;
    };
    /** Draws the rectangle and picks what it crosses now, wherever the items have moved. */
    const pickCrossed = (): void => {
        if (drag?.moved !== true) return;
        if (isOff()) {
            endDrag();
            return;
        }

        const box = region.getBoundingClientRect();
        const { clientX, clientY, shiftKey } = drag.pointer;
        const startX = drag.x + box.left - region.scrollLeft;
        const startY = drag.y + box.top - region.scrollTop;
        const [left, right] = [
            Math.min(startX, clientX),
            Math.max(startX, clientX),
        ];
        const [top, bottom] = [
            Math.min(startY, clientY),
            Math.max(startY, clientY),
        ];
        drawBox([left, right], [top, bottom]);
        const items = readItems();
        const crossed = items.filter(({ element }) => {
            const item = element.getBoundingClientRect();

            return (
                item.left < right &&
                item.right > left &&
                item.top < bottom &&
                item.bottom > top
            );
        });

        reportPicked(items, [
            ...(shiftKey ? drag.before : []),
            ...crossed.map((item) => item.id),
        ]);
    };
    /** Turns the press into a drag once far enough, and draws it. */
    const onPointerMove = (event: PointerEvent): void => {
        if (drag === undefined) return;

        // A button that was let go outside the region ended unheard.
        if (event.buttons === 0) {
            endDrag();
            return;
        }

        if (!drag.moved) {
            const { clientX, clientY } = drag.pointer;
            const distance = Math.hypot(
                event.clientX - clientX,
                event.clientY - clientY,
            );
            if (distance < dragStartDistance) return;

            // From here the region hears the pointer wherever it goes.
            region.setPointerCapture(event.pointerId);
            drag.moved = true;
            // Shift with the press may have stretched a selection made before.
            getSelection()?.removeAllRanges();
        }

        drag.pointer = event;
        pickCrossed();
    };
    /** Forgets the press or drag, keeping what it picked. */
    const endDrag = (): void => {
        drag = undefined;
        if (shown !== undefined) shown.hidden = true;
    };

    /**
     * Makes the first picked item current, or else the first one, when the
     * keyboard comes to the region with no item current. So a screen reader
     * says where it is.
     */
    const onFocus = (): void => {
        if (!region.matches(":focus-visible")) return;

        const items = readItems();
        if (items.some((item) => item.id === current)) return;

        const ids = picked();
        const item = items.find(({ id }) => ids.includes(id)) ?? items[0];
        if (item !== undefined) makeCurrent(item);
    };

    /** Handles Escape in a drag and the listbox keys of the region. */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (isOff()) return;

        if (drag?.moved === true && event.key === "Escape") {
            // Heard here only, so a Dialog around the region stays open.
            event.preventDefault();
            event.stopPropagation();
            onPick(drag.before);
            endDrag();
            return;
        }

        // A control inside the region keeps its own keys.
        if (event.target !== region) return;

        const items = readItems();
        const first = items[0];
        if (first === undefined) return;

        if (event.ctrlKey || event.metaKey) {
            if (!matchesKey(event, "a")) return;

            event.preventDefault();
            reportPicked(items, [...picked(), ...items.map((item) => item.id)]);
            return;
        }
        // With Alt, an arrow is the browser's, as in Back.
        if (event.altKey) return;

        const at = items.findIndex((item) => item.id === current);
        if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            if (!event.repeat) pressItem(items[at] ?? first, event.shiftKey);
            return;
        }

        const across = isRtl(region) ? -1 : 1;
        const last = items.length - 1;
        const moves: Readonly<Record<string, number>> = {
            ArrowDown: findInNextRow(items, at, 1),
            ArrowUp: findInNextRow(items, at, -1),
            ArrowRight: at + across,
            ArrowLeft: at - across,
            Home: 0,
            End: last,
        };
        const next = moves[event.key];
        if (next === undefined) return;

        event.preventDefault();
        makeCurrent(items[Math.min(last, Math.max(0, next))] as AreaItemType);
    };

    const listening = new AbortController();
    const { signal } = listening;
    region.addEventListener("click", onClick, { signal });
    region.addEventListener("pointerdown", onPointerDown, { signal });
    region.addEventListener("selectstart", preventNativeDrag, { signal });
    region.addEventListener("dragstart", preventNativeDrag, { signal });
    region.addEventListener("pointermove", onPointerMove, { signal });
    region.addEventListener("pointerup", endDrag, { signal });
    region.addEventListener("pointercancel", endDrag, { signal });
    region.addEventListener("keydown", onKeyDown, { signal });
    // It does not bubble, so a control inside the region is not heard.
    region.addEventListener("focus", onFocus, { signal });
    // What scrolls may be around the region too. A scroll inside a shadow root
    // is not heard at the document, so its root is listened to as well.
    for (const root of [region.ownerDocument, region.getRootNode()]) {
        root.addEventListener("scroll", pickCrossed, { capture: true, signal });
    }

    return () => {
        listening.abort();
        endDrag();
    };
}
