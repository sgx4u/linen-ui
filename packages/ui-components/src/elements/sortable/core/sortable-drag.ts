/**
 * Dragging an item of a sortable list to another place, in its list or in
 * another one. It reads the lists from the page:
 *
 * - the root of the lists, or one list: it has `data-sortable-list` when it is
 *   the only one;
 * - a list: `data-sortable-list` with its name, `data-orientation`, and
 *   `data-sortable-disabled` when nothing goes in or out of it;
 * - an item, a child of its list: `data-sortable-item` with its value, and
 *   `data-sortable-fixed` when it cannot move;
 * - a box around a list that also takes a drop: `data-sortable-zone`.
 */

import { focusableSelector, isRtl } from "linen-ui";
import {
    sortableLiftClassName,
    sortableSlotClassName,
} from "./sortable-definition.js";
import { moveSortableItem, type SortableValuesType } from "./sortable-order.js";

/** How far a mouse or a pen moves before a press is a drag, in pixels. */
const startDistance = 5;
/** How far a finger may move while it is held before the drag, in pixels. */
const holdSlack = 8;
/** How long a finger is held on an item before it is lifted, in milliseconds. */
const holdTime = 200;
/** How near to an edge the pointer scrolls, in pixels. */
const edgeSize = 60;
/** How far a box scrolls in a second at the very edge, in pixels. */
const edgeSpeed = 900;

/** The lists of a root as they are on the page. */
export type SortableReadType = {
    /** The lists that take and give items, in the order of the page. */
    readonly lists: readonly HTMLElement[];
    /** The values of the items of each of those lists. */
    readonly values: SortableValuesType;
    /** The values of the items that cannot move. */
    readonly fixed: ReadonlySet<string>;
};

/** Where an item was, to glide it from there. */
export type SortablePlacesType = ReadonlyMap<string, DOMRect>;

/** What a drag of an item starts with. */
export type SortableDragInputType = {
    /** The element around every list, or the only list. */
    readonly root: HTMLElement;
    /** The item that is pressed. */
    readonly item: HTMLElement;
    /** The press on it. */
    readonly event: PointerEvent;
    /**
     * Runs when the item is dropped at another place, with the values of the
     * lists that are on the page. Change them at once, such as with
     * `flushSync`, so the item lands on its new place.
     */
    readonly onDrop: (values: SortableValuesType) => void;
    /** Runs when the drag starts. */
    readonly onStart: () => void;
    /**
     * Runs when a drag that started ends, after `onDrop`, with whether the item
     * was dropped, also at the place it had.
     */
    readonly onEnd: (isDropped: boolean) => void;
};

/**
 * Gives the items of one list, in the order of the page.
 *
 * @example
 * itemsOf(list).map((item) => item.dataset["sortableItem"]);
 */
export function itemsOf(list: Element): HTMLElement[] {
    return [...list.children].filter(
        (child): child is HTMLElement =>
            child instanceof HTMLElement &&
            child.dataset["sortableItem"] !== undefined,
    );
}

/** Gives the value of an item. */
function valueOf(item: HTMLElement): string {
    return item.dataset["sortableItem"] as string;
}

/**
 * Gives the handle of an item. One of a list inside the item is not its own.
 *
 * @example
 * (handleOf(item) ?? item).focus();
 */
export function handleOf(item: HTMLElement): HTMLElement | undefined {
    return [
        ...item.querySelectorAll<HTMLElement>("[data-sortable-handle]"),
    ].find((handle) => handle.closest("[data-sortable-item]") === item);
}

/**
 * Tells whether an item can be moved: not when it is disabled, and not when its
 * list, its handle or a `fieldset` around it is.
 *
 * @example
 * if (canMove(item)) item.dataset["state"] = "lifted";
 */
export function canMove(item: HTMLElement): boolean {
    const list = item.parentElement as HTMLElement;

    return (
        item.dataset["sortableFixed"] === undefined &&
        list.dataset["sortableDisabled"] === undefined &&
        item.closest("fieldset:disabled") === null &&
        handleOf(item)?.matches(":disabled, [aria-disabled=true]") !== true
    );
}

/**
 * Reads the lists of a root from the page. A list of a root inside it belongs to
 * that one, and a disabled list is left out.
 *
 * @example
 * const { lists, values, fixed } = readSortable(root);
 */
export function readSortable(root: HTMLElement): SortableReadType {
    const lists = (
        root.matches("[data-sortable-list]")
            ? [root]
            : [
                  ...root.querySelectorAll<HTMLElement>("[data-sortable-list]"),
              ].filter(
                  (list) =>
                      !list.hasAttribute("data-sortable-root") &&
                      list.parentElement?.closest("[data-sortable-root]") ===
                          root,
              )
    ).filter((list) => list.dataset["sortableDisabled"] === undefined);
    const values: Record<string, string[]> = {};
    const fixed = new Set<string>();
    for (const list of lists) {
        values[list.dataset["sortableList"] as string] = itemsOf(list).map(
            (item) => {
                if (item.dataset["sortableFixed"] !== undefined) {
                    fixed.add(valueOf(item));
                }

                return valueOf(item);
            },
        );
    }

    return { lists, values, fixed };
}

/** Gives a text that is the same for two readings with the same items. */
function keyOf({ values, fixed }: SortableReadType): string {
    return JSON.stringify([values, [...fixed]]);
}

/**
 * Remembers where the items of some lists are now.
 *
 * @example
 * const places = readPlaces(readSortable(root).lists);
 * // Change the order, then:
 * glideFrom(readSortable(root).lists, places);
 */
export function readPlaces(lists: readonly Element[]): SortablePlacesType {
    return new Map(
        lists
            .flatMap(itemsOf)
            .map((item) => [valueOf(item), item.getBoundingClientRect()]),
    );
}

/**
 * Lets every item slide from where it was to where it is now. Nothing moves when
 * the reader asks for reduced motion.
 *
 * @example
 * glideFrom(lists, places);
 */
export function glideFrom(
    lists: readonly Element[],
    places: SortablePlacesType,
): void {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const item of lists.flatMap(itemsOf)) {
        const from = places.get(valueOf(item));
        for (const animation of item.getAnimations()) animation.cancel();
        const to = item.getBoundingClientRect();
        if (from === undefined || to.width === 0) continue;
        const x = from.left - to.left;
        const y = from.top - to.top;
        if (x === 0 && y === 0) continue;
        item.animate(
            {
                transform: [
                    `translate(${String(x)}px, ${String(y)}px)`,
                    "none",
                ],
            },
            { duration: 200, easing: "ease-out" },
        );
    }
}

/**
 * Tells whether the page itself is kept from scrolling along an axis, as an open
 * Dialog does. The page follows the body when the root element sets nothing.
 */
function isPageLocked(axis: "x" | "y"): boolean {
    const name = axis === "x" ? "overflowX" : "overflowY";
    const page = getComputedStyle(document.documentElement)[name];

    return (
        (page === "visible" ? getComputedStyle(document.body)[name] : page) ===
        "hidden"
    );
}

/** Gives the box that scrolls `from` one way along one axis, or the page. */
function scrollerOf(
    from: Element,
    axis: "x" | "y",
    way: number,
): Element | undefined {
    for (let box: Element | null = from; box; box = box.parentElement) {
        const isPage = box === document.scrollingElement;
        const style = getComputedStyle(box);
        const overflow = axis === "x" ? style.overflowX : style.overflowY;
        if (isPage ? isPageLocked(axis) : !/auto|scroll/.test(overflow)) {
            continue;
        }
        const most =
            axis === "x"
                ? box.scrollWidth - box.clientWidth
                : box.scrollHeight - box.clientHeight;
        // A box that reads from the right counts from 0 down.
        const at =
            axis === "y"
                ? box.scrollTop
                : box.scrollLeft +
                  (style.direction === "rtl" && !isPage ? most : 0);
        if (way > 0 ? at < most - 1 : at > 0) return box;
    }

    return undefined;
}

/**
 * Scrolls the boxes around `from`, and the page, while the pointer is near one of
 * their edges and has moved toward it.
 */
function scrollAtEdges(
    from: Element,
    x: number,
    y: number,
    startX: number,
    startY: number,
    seconds: number,
): boolean {
    let didScroll = false;
    for (const axis of ["x", "y"] as const) {
        const pointer = axis === "x" ? x : y;
        const way = Math.sign(pointer - (axis === "x" ? startX : startY));
        if (way === 0) continue;
        const box = scrollerOf(from, axis, way);
        if (box === undefined) continue;
        const rect = box.getBoundingClientRect();
        const isPage = box === document.scrollingElement;
        const size = axis === "x" ? innerWidth : innerHeight;
        const start = isPage
            ? 0
            : Math.max(0, axis === "x" ? rect.left : rect.top);
        const end = isPage
            ? size
            : Math.min(size, axis === "x" ? rect.right : rect.bottom);
        const depth =
            way > 0
                ? Math.max(0, pointer - (end - edgeSize))
                : Math.min(0, pointer - (start + edgeSize));
        if (depth === 0) continue;
        const step =
            Math.max(-1, Math.min(1, depth / edgeSize)) * edgeSpeed * seconds;
        box.scrollBy({
            [axis === "x" ? "left" : "top"]: step,
            behavior: "instant",
        });
        didScroll = true;
    }

    return didScroll;
}

/**
 * Tells whether a point is on an element, and not on a part of it that a box
 * around it, up to `root`, hides.
 */
function isAt(element: Element, root: Element, x: number, y: number): boolean {
    for (
        let box: Element | null = element;
        box && root.contains(box);
        box = box.parentElement
    ) {
        if (box !== element && getComputedStyle(box).overflow === "visible") {
            continue;
        }
        const { left, right, top, bottom } = box.getBoundingClientRect();
        if (x < left || x > right || y < top || y > bottom) return false;
    }

    return true;
}

/** Gives the corner that the content of a list starts at, also when it scrolled. */
function cornerOf(list: Element): { readonly x: number; readonly y: number } {
    const { x, y } = list.getBoundingClientRect();

    return { x: x - list.scrollLeft, y: y - list.scrollTop };
}

/** Gives the box of an element from the corner of its list. */
function placeIn(element: Element, list: Element): DOMRect {
    const box = element.getBoundingClientRect();
    const around = cornerOf(list);

    return new DOMRect(
        box.x - around.x,
        box.y - around.y,
        box.width,
        box.height,
    );
}

/**
 * Lets the pointer that pressed an item drag it to another place.
 *
 * A mouse or a pen drags once it has moved 5 pixels. A finger on a handle drags
 * at once, and on an item without one it is first held still for a fifth of a
 * second, so a swipe still scrolls the page. A copy of the item follows the
 * pointer, a dashed slot shows where it lands, and the others slide out of its
 * way. Near an edge of a box that scrolls, or of the window, it scrolls on.
 * Escape puts the item back. The lists may change meanwhile: the item lands among
 * the items they have at the drop, and the drag ends without a move when the item
 * itself goes away or is disabled. A press that does not move stays a click, and the
 * click that ends a drag reaches nothing. While it runs, the root has
 * `data-dragging`.
 *
 * A press on a control inside the item, or outside the handle of an item that
 * has one, starts nothing, and neither does one on a disabled handle.
 *
 * @returns A function that ends the drag without a move.
 * @example
 * item.addEventListener("pointerdown", (event) => {
 *     dragSortableItem({ root, item, event, onStart, onDrop, onEnd });
 * });
 */
export function dragSortableItem({
    root,
    item,
    event: press,
    onDrop,
    onStart,
    onEnd,
}: SortableDragInputType): () => void {
    /** Does nothing: no drag started. */
    const nothing = (): void => {};
    const source = item.parentElement as HTMLElement;
    const target = press.target as Element;
    const handle = handleOf(item);
    const control = target.closest(`${focusableSelector}, label`);
    const isOwn =
        target.closest("[data-sortable-item]") === item &&
        (handle === undefined
            ? control === null || control === item || !item.contains(control)
            : handle.contains(target));
    if (press.button !== 0 || !press.isPrimary || !isOwn || !canMove(item)) {
        return nothing;
    }

    const controller = new AbortController();
    const { signal } = controller;
    // Stops the click that ends a drag, which comes after `controller`.
    const release = new AbortController();
    const value = valueOf(item);
    const isHeld = press.pointerType === "touch" && handle === undefined;
    const isRight = isRtl(source);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pointerX = press.clientX;
    let pointerY = press.clientY;
    /** What a drag makes as it starts. */
    type DragType = {
        /** The lists as the items and the slot were last put in them. */
        read: SortableReadType;
        readonly lift: HTMLElement;
        readonly slot: HTMLElement;
        readonly from: DOMRect;
        /** The part of the item that had focus, which a drag takes away. */
        readonly focused: boolean;
        /** The `display` in the styles of the item, which a drag replaces. */
        readonly display: string;
        list: HTMLElement;
        index: number;
        /** Where the items and the slot are, from the corner of their list. */
        places: Map<string, DOMRect>;
        frame: number;
    };
    /** The drag, once it started. */
    let drag: DragType | undefined;

    /** Gives the items of a list that can move, without the dragged one. */
    const othersOf = (read: SortableReadType, list: HTMLElement): string[] =>
        (
            read.values[
                list.dataset["sortableList"] as string
            ] as readonly string[]
        ).filter((one) => one !== value && !read.fixed.has(one));

    /** Puts the slot at its place, and the items around it, and measures them. */
    const arrange = (current: DragType): void => {
        const { read, slot, list, index } = current;
        const name = list.dataset["sortableList"] as string;
        const values = moveSortableItem({
            values: read.values,
            value,
            list: name,
            index,
            fixed: read.fixed,
        });
        const before = readPlaces(read.lists);
        // Out of the list only now, so the others are measured with it in place.
        item.style.display = "none";
        const slotBefore = slot.isConnected
            ? slot.getBoundingClientRect()
            : undefined;
        if (slot.parentElement !== list) list.append(slot);
        for (const one of read.lists) {
            const order = values[
                one.dataset["sortableList"] as string
            ] as readonly string[];
            for (const each of itemsOf(one)) {
                each.style.order = String(order.indexOf(valueOf(each)));
            }
        }
        slot.style.order = String(
            (values[name] as readonly string[]).indexOf(value),
        );

        current.places = new Map();
        for (const one of read.lists) {
            for (const each of itemsOf(one)) {
                for (const animation of each.getAnimations()) {
                    animation.cancel();
                }
                current.places.set(valueOf(each), placeIn(each, one));
            }
        }
        current.places.set(value, placeIn(slot, list));
        glideFrom(read.lists, before);
        if (slotBefore !== undefined) {
            glideSlot(slot, slotBefore);
        }
    };

    /** Lets the slot slide from where it was. */
    const glideSlot = (slot: HTMLElement, from: DOMRect): void => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const to = slot.getBoundingClientRect();
        const x = from.left - to.left;
        const y = from.top - to.top;
        slot.animate(
            {
                transform: [
                    `translate(${String(x)}px, ${String(y)}px)`,
                    "none",
                ],
            },
            { duration: 200, easing: "ease-out" },
        );
    };

    /** Takes the place that a drag gave to each item off them again. */
    const clearOrder = (lists: readonly HTMLElement[]): void => {
        for (const each of lists.flatMap(itemsOf)) {
            each.style.removeProperty("order");
        }
    };

    /**
     * Tells whether the app changed the lists since the slot was put in them, or
     * disabled a `fieldset` around them.
     */
    const isStale = (current: DragType): boolean =>
        root.closest("fieldset:disabled") !== null ||
        keyOf(readSortable(root)) !== keyOf(current.read);

    /** Puts the slot among the items the app shows now. */
    const refresh = (current: DragType): void => {
        const read = readSortable(root);
        clearOrder(
            current.read.lists.filter((one) => !read.lists.includes(one)),
        );
        current.read = read;
        // The list under the pointer may be gone.
        if (!read.lists.includes(current.list)) current.list = source;
        current.index = Math.min(
            current.index,
            othersOf(read, current.list).length,
        );
        arrange(current);
    };

    /** Finds the list and the place under the pointer. */
    const findPlace = (): void => {
        if (drag === undefined) return;
        if (isStale(drag)) {
            // The app took the item away, or disabled it.
            if (!item.isConnected || !canMove(item)) {
                end(false, true);

                return;
            }
            refresh(drag);
        }

        const { read, from, places } = drag;
        const list =
            read.lists.find((one) => {
                const zone = one.closest("[data-sortable-zone]");

                return isAt(
                    zone && root.contains(zone) ? zone : one,
                    root,
                    pointerX,
                    pointerY,
                );
            }) ?? drag.list;
        const around = cornerOf(list);
        const others = othersOf(read, list);
        const isSame = list === drag.list;
        let index = isSame ? drag.index : others.length;

        if (list.dataset["orientation"] === "vertical") {
            // The middle of the dragged item, against the middles of the others.
            const middle =
                from.top + pointerY - press.clientY + from.height / 2;
            index = others.filter((one) => {
                const box = places.get(one) as DOMRect;

                return around.y + box.y + box.height / 2 < middle;
            }).length;
        } else {
            const x = pointerX - around.x;
            const y = pointerY - around.y;
            const hit = others.findIndex((one) => {
                const box = places.get(one) as DOMRect;

                return (
                    x >= box.left &&
                    x <= box.right &&
                    y >= box.top &&
                    y <= box.bottom
                );
            });
            if (hit !== -1) {
                const box = places.get(others[hit] as string) as DOMRect;
                const slot = places.get(value) as DOMRect;
                // Past the middle of a neighbor in the same row, so two items
                // of different widths do not swap back and forth.
                const isPast =
                    (x - (box.left + box.width / 2)) * (isRight ? -1 : 1);
                const isRow =
                    isSame && Math.abs(box.y - slot.y) < box.height / 2;
                const isAfter = isRow && hit >= drag.index;
                const isBefore = isRow && hit < drag.index;
                if (!(isAfter && isPast < 0) && !(isBefore && isPast > 0)) {
                    // To the place of that neighbor, which is one further
                    // on when the slot stands before it.
                    index = isSame && hit >= drag.index ? hit + 1 : hit;
                }
            }
        }

        if (list === drag.list && index === drag.index) return;

        drag.list = list;
        drag.index = index;
        arrange(drag);
    };

    /** Puts the copy under the pointer. */
    const follow = (current: DragType): void => {
        const x = pointerX - press.clientX;
        const y = pointerY - press.clientY;
        current.lift.style.translate = `${String(x)}px ${String(y)}px`;
        findPlace();
    };

    /** Lifts the item off its list, and gives what the drag made. */
    const start = (): DragType | undefined => {
        clearTimeout(timer);
        const read = readSortable(root);
        // It may have been disabled or taken off the page after the press.
        if (!item.isConnected || !canMove(item)) {
            end(false);

            return undefined;
        }
        const from = item.getBoundingClientRect();
        const lift = item.cloneNode(true) as HTMLElement;
        delete lift.dataset["sortableItem"];
        lift.dataset["slot"] = "sortable-lift";
        lift.removeAttribute("id");
        for (const each of lift.querySelectorAll("[id]")) {
            each.removeAttribute("id");
        }
        // A copy of a chosen radio button would take the choice of its name.
        for (const each of lift.querySelectorAll("[name]")) {
            each.removeAttribute("name");
        }
        lift.inert = true;
        lift.ariaHidden = "true";
        lift.popover = "manual";
        lift.className = `${item.className} ${sortableLiftClassName()}`;
        Object.assign(lift.style, {
            position: "fixed",
            inset: "auto",
            left: `${String(from.left)}px`,
            top: `${String(from.top)}px`,
            width: `${String(from.width)}px`,
            height: `${String(from.height)}px`,
            margin: "0",
            overflow: "hidden",
        });

        const slot = document.createElement("li");
        slot.dataset["slot"] = "sortable-slot";
        slot.ariaHidden = "true";
        slot.className = sortableSlotClassName();
        slot.style.height = `${String(from.height)}px`;
        if (source.dataset["orientation"] === "horizontal") {
            slot.style.width = `${String(from.width)}px`;
        }

        const name = source.dataset["sortableList"] as string;
        const index = (read.values[name] as readonly string[])
            .filter((one) => !read.fixed.has(one))
            .indexOf(value);
        const current: DragType = {
            focused: item.contains(document.activeElement),
            display: item.style.display,
            read,
            lift,
            slot,
            from,
            list: source,
            index,
            places: new Map(),
            frame: 0,
        };
        drag = current;
        source.append(lift);
        lift.showPopover();
        arrange(current);
        root.setAttribute("data-dragging", "");
        document.documentElement.style.cursor = "grabbing";
        getSelection()?.removeAllRanges();
        onStart();

        let time = performance.now();
        /** Scrolls on in each frame while the item is held near an edge. */
        const scrollOn = (now: number): void => {
            // A frame that comes late does not jump.
            const seconds = Math.min(now - time, 50) / 1000;
            time = now;
            current.frame = requestAnimationFrame(scrollOn);
            const did = scrollAtEdges(
                current.list,
                pointerX,
                pointerY,
                press.clientX,
                press.clientY,
                seconds,
            );
            if (did || isStale(current)) findPlace();
        };
        current.frame = requestAnimationFrame(scrollOn);

        // The click that ends the drag would press what is under the pointer,
        // also after Escape, while the button is still down.
        addEventListener(
            "pointerup",
            () => {
                const stop = new AbortController();
                addEventListener(
                    "click",
                    (click) => {
                        click.stopPropagation();
                        click.preventDefault();
                    },
                    { capture: true, signal: stop.signal },
                );
                setTimeout(() => {
                    stop.abort();
                });
            },
            { once: true, signal: release.signal },
        );

        return current;
    };

    /** Lets go of the item, and moves it when it was dropped. */
    const end = (isDropped: boolean, isHeldOn = isDropped): void => {
        controller.abort();
        if (!isHeldOn) release.abort();
        clearTimeout(timer);
        if (drag === undefined) return;

        const { read, lift, slot, list, index, frame, focused, display } = drag;
        drag = undefined;
        cancelAnimationFrame(frame);
        const values = moveSortableItem({
            values: read.values,
            value,
            list: list.dataset["sortableList"] as string,
            index,
            fixed: read.fixed,
        });
        const moved = Object.keys(values).some(
            (name) =>
                values[name]?.join("\n") !== read.values[name]?.join("\n"),
        );
        const before = readPlaces(read.lists);
        slot.remove();
        item.style.display = display;
        clearOrder(read.lists);
        root.removeAttribute("data-dragging");
        document.documentElement.style.removeProperty("cursor");
        if (isDropped && moved) onDrop(values);
        onEnd(isDropped);

        const { lists } = readSortable(root);
        const landed = lists
            .flatMap(itemsOf)
            .find((each) => valueOf(each) === value);
        // The others are already where they slid to.
        glideFrom(lists, new Map([...before].filter(([key]) => key !== value)));
        if (focused && landed) {
            (handleOf(landed) ?? landed).focus({ preventScroll: true });
        }
        if (
            landed === undefined ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            lift.remove();

            return;
        }
        const to = landed.getBoundingClientRect();
        const from = lift.getBoundingClientRect();
        /** Takes the copy away. */
        const settle = (): void => {
            lift.remove();
        };
        // The item is unseen until the copy is there. Not by `visibility`, which
        // would take the focus away again.
        landed.animate({ opacity: [0, 0] }, 200);
        lift.style.translate = "none";
        lift.style.left = `${String(to.left)}px`;
        lift.style.top = `${String(to.top)}px`;
        const x = from.left - to.left;
        const y = from.top - to.top;
        lift.animate(
            { translate: [`${String(x)}px ${String(y)}px`, "0px 0px"] },
            { duration: 200, easing: "ease-out" },
        ).finished.then(settle, settle);
    };

    addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerId !== press.pointerId) return;
            // The button was let go where the page could not hear it.
            if (event.pointerType !== "touch" && (event.buttons & 1) === 0) {
                end(false);

                return;
            }

            pointerX = event.clientX;
            pointerY = event.clientY;
            if (drag !== undefined) {
                follow(drag);

                return;
            }
            const distance = Math.hypot(
                pointerX - press.clientX,
                pointerY - press.clientY,
            );
            if (isHeld) {
                // A swipe scrolls the page.
                if (distance > holdSlack) end(false);
            } else if (distance >= startDistance) {
                const started = start();
                if (started) follow(started);
            }
        },
        { signal },
    );
    addEventListener(
        "pointerup",
        (event) => {
            if (event.pointerId !== press.pointerId) return;
            if (drag !== undefined && isStale(drag)) findPlace();
            end(true);
        },
        { signal },
    );
    addEventListener(
        "pointercancel",
        (event) => {
            if (event.pointerId === press.pointerId) end(false);
        },
        { signal },
    );
    // A held finger opens a menu in some browsers, and a picture drags itself.
    for (const type of ["contextmenu", "dragstart"]) {
        item.addEventListener(
            type,
            (event) => {
                event.preventDefault();
            },
            { signal },
        );
    }
    // The wheel scrolls too.
    addEventListener("scroll", () => findPlace(), { capture: true, signal });
    addEventListener(
        "keydown",
        (event) => {
            if (event.key !== "Escape" || drag === undefined) return;
            // Heard here only, so a Dialog around the list stays open.
            event.preventDefault();
            event.stopPropagation();
            end(false, true);
        },
        { capture: true, signal },
    );
    if (isHeld) timer = setTimeout(start, holdTime);

    return () => {
        end(false);
    };
}
