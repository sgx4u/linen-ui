/**
 * Dragging a Drawer with a finger, a pen or the mouse, with no framework. It
 * follows the pointer, and on letting go says which size to go to.
 */

import { keepsDrag } from "linen-ui";

/** The edge of the window a Drawer is at, as it is on the screen. */
export type DrawerEdgeType = "top" | "bottom" | "left" | "right";

/** What a drag reads each time it needs it. */
export type DrawerDragType = {
    /** The edge the Drawer is at. */
    readonly edge: () => DrawerEdgeType;
    /**
     * The CSS length of each snap point, along the way the Drawer is dragged, or
     * `undefined` when it has none.
     */
    readonly sizes: readonly string[] | undefined;
    /**
     * Runs on letting go of a drag, with the index of the size to go to, or
     * `null` to close. A Drawer with no sizes gets `0` to stay.
     */
    readonly onRelease: (index: number | null) => void;
};

/** How fast a flick is, in pixels per millisecond. */
const flickSpeed = 0.5;
/** How long a pointer can rest before it is no flick, in milliseconds. */
const rested = 100;
/** How far a pointer moves before it is known which way it goes, in pixels. */
const certain = 8;

/** A drag from its first press on. */
type GestureType = {
    readonly target: Element;
    readonly x: number;
    readonly y: number;
    /** Set when the pointer goes along the edge's axis, and the drag is on. */
    moving?: {
        readonly edge: DrawerEdgeType;
        /** The size as it was, in pixels and as its inline style. */
        readonly from: number;
        readonly style: string;
        /** The snap points, in pixels. */
        readonly sizes: readonly number[];
        /** How far towards the edge it is, and how fast it got there. */
        away: number;
        speed: number;
        time: number;
    };
};

/**
 * Lets a pointer drag a Drawer. It moves towards its edge to close, and with
 * sizes it grows and shrinks between them. A box inside that can still scroll
 * that way scrolls instead, and a field or a slider keeps the pointer.
 *
 * @returns How to stop.
 * @example
 * const stop = dragDrawer(dialog, () => ({
 *     edge: () => "bottom",
 *     sizes: undefined,
 *     onRelease: (index) => index === null && close(),
 * }));
 */
export function dragDrawer(
    element: HTMLElement,
    read: () => DrawerDragType,
): () => void {
    const listening = new AbortController();
    const { signal } = listening;
    let gesture: GestureType | undefined;

    /** Gives the element back the look it had before the drag. */
    const letGo = (): void => {
        const moving = gesture?.moving;
        gesture = undefined;
        if (moving === undefined) return;

        element.style[dimensionOf(moving.edge)] = moving.style;
        element.style.translate = "";
        element.style.transition = "";
        element.style.userSelect = "";
    };

    /** Keeps a press that may become a drag. */
    const begin = (target: Element, x: number, y: number): void => {
        letGo();
        // A layer inside this one is dragged by itself, and a press on the
        // backdrop lands on the element, outside its box.
        const layer = target.closest("dialog, [popover]");
        const box = element.getBoundingClientRect();
        const inside =
            x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
        const held =
            target.closest("[data-slot=drawer-handle]") === null &&
            keepsDrag(target);
        if ((layer === null || layer.contains(element)) && inside && !held) {
            gesture = { target, x, y };
        }
    };

    /** Follows the pointer, and says whether this is a drag of the Drawer. */
    const move = (x: number, y: number, time: number): boolean => {
        if (gesture === undefined) return false;

        const across = x - gesture.x;
        const down = y - gesture.y;
        let { moving } = gesture;
        if (moving === undefined) {
            if (Math.max(Math.abs(across), Math.abs(down)) < certain) {
                return false;
            }

            const edge = read().edge();
            const upright = dimensionOf(edge) === "height";
            const away = awayOf(edge, across, down);
            const dimension = dimensionOf(edge);
            const style = element.style[dimension];
            const from = sizeOf(element, dimension);
            element.style.transition = "none";
            const sizes = (read().sizes ?? []).map((size) => {
                element.style[dimension] = size;

                return sizeOf(element, dimension);
            });
            element.style[dimension] = style;
            const grows = away < 0 && from < Math.max(...sizes) - 1;
            const onHandle =
                gesture.target.closest("[data-slot=drawer-handle]") !== null;
            if (
                Math.abs(across) > Math.abs(down) === upright ||
                (away < 0 && !grows) ||
                (!onHandle && scrolls(gesture.target, element, across, down))
            ) {
                element.style.transition = "";
                gesture = undefined;

                return false;
            }

            moving = { edge, from, style, sizes, away: 0, speed: 0, time };
            gesture.moving = moving;
            element.style.userSelect = "none";
            element.ownerDocument.getSelection()?.removeAllRanges();
        }

        const away = awayOf(moving.edge, across, down);
        if (time > moving.time) {
            moving.speed = (away - moving.away) / (time - moving.time);
            moving.time = time;
        }
        moving.away = away;
        const { from, sizes } = moving;
        const size = from - away;
        const least = sizes.length === 0 ? from : Math.min(...sizes);
        const offset = Math.max(0, least - size);
        if (sizes.length > 0) {
            element.style[dimensionOf(moving.edge)] =
                `${String(Math.min(Math.max(size, least), Math.max(...sizes)))}px`;
        }
        element.style.translate = translateOf(moving.edge, offset);

        return true;
    };

    /** Ends the drag, and says where to go. */
    const end = (time: number): void => {
        const moving = gesture?.moving;
        letGo();
        if (moving === undefined) return;

        const flick =
            Math.abs(moving.speed) > flickSpeed && time - moving.time < rested
                ? Math.sign(moving.speed)
                : 0;
        read().onRelease(
            releaseOf(
                moving.sizes.length === 0 ? [moving.from] : moving.sizes,
                moving.from - moving.away,
                flick,
            ),
        );
    };

    element.addEventListener(
        "touchstart",
        ({ touches, target }) => {
            const [touch] = touches;
            // Two fingers zoom.
            if (touches.length === 1 && touch) {
                begin(target as Element, touch.clientX, touch.clientY);
            } else letGo();
        },
        { signal, passive: true },
    );
    element.addEventListener(
        "touchmove",
        (event) => {
            const [touch] = event.touches;
            if (!touch || !event.cancelable) return;

            // Neither the page nor a box around it scrolls meanwhile.
            if (move(touch.clientX, touch.clientY, event.timeStamp)) {
                event.preventDefault();
            }
        },
        { signal, passive: false },
    );
    element.addEventListener(
        "touchend",
        ({ timeStamp }) => {
            end(timeStamp);
        },
        { signal },
    );
    element.addEventListener("touchcancel", letGo, { signal });

    // A finger is followed above, where the page can be kept from scrolling.
    element.addEventListener(
        "pointerdown",
        (event) => {
            if (event.pointerType === "touch" || event.button !== 0) return;

            begin(event.target as Element, event.clientX, event.clientY);
        },
        { signal },
    );
    element.addEventListener(
        "pointermove",
        (event) => {
            if (event.pointerType === "touch" || gesture === undefined) return;
            // The button was let go of where it could not be heard.
            if (event.buttons === 0) {
                letGo();
                return;
            }

            const started = gesture.moving !== undefined;
            if (
                move(event.clientX, event.clientY, event.timeStamp) &&
                !started
            ) {
                element.setPointerCapture(event.pointerId);
            }
        },
        { signal },
    );
    element.addEventListener(
        "pointerup",
        (event) => {
            if (event.pointerType !== "touch") end(event.timeStamp);
        },
        { signal },
    );
    element.addEventListener(
        "pointercancel",
        (event) => {
            if (event.pointerType !== "touch") letGo();
        },
        { signal },
    );
    // The mouse would drag a picture or a link itself, and end this drag.
    element.addEventListener(
        "dragstart",
        (event) => {
            if (gesture && !gesture.target.closest("[draggable=true]")) {
                event.preventDefault();
            }
        },
        { signal },
    );

    return () => {
        letGo();
        listening.abort();
    };
}

/**
 * Gives the index of the size to go to from `size`, or `null` to close. A flick
 * goes to the next size its way. Without one, it closes past a third of the
 * smallest size, and else goes to the nearest.
 */
function releaseOf(
    sizes: readonly number[],
    size: number,
    flick: number,
): number | null {
    const least = Math.min(...sizes);
    if (flick === 0 && size < (least * 2) / 3) return null;

    let wanted = sizes.filter((each) =>
        flick > 0 ? each < size - 1 : flick < 0 ? each > size + 1 : true,
    );
    if (wanted.length === 0) {
        if (flick > 0) return null;
        wanted = [Math.max(...sizes)];
    }
    const nearest = wanted.reduce((best, each) =>
        Math.abs(each - size) < Math.abs(best - size) ? each : best,
    );

    return sizes.indexOf(nearest);
}

/** Which length of a Drawer at this edge a drag changes. */
function dimensionOf(edge: DrawerEdgeType): "width" | "height" {
    return edge === "left" || edge === "right" ? "width" : "height";
}

/** The length of the element, without the scale of a Drawer that is behind. */
function sizeOf(element: HTMLElement, dimension: "width" | "height"): number {
    return dimension === "width" ? element.offsetWidth : element.offsetHeight;
}

/** How far a movement goes towards the edge. */
function awayOf(edge: DrawerEdgeType, across: number, down: number): number {
    const along = dimensionOf(edge) === "width" ? across : down;

    return edge === "left" || edge === "top" ? -along : along;
}

/** The `translate` that puts a Drawer this far past its edge. */
function translateOf(edge: DrawerEdgeType, offset: number): string {
    const way = edge === "left" || edge === "top" ? -1 : 1;
    const length = `${String(offset * way)}px`;

    return dimensionOf(edge) === "width" ? `${length} 0` : `0 ${length}`;
}

/** Whether a box between the pointer and the Drawer can still scroll that way. */
function scrolls(from: Element, layer: Element, x: number, y: number): boolean {
    const across = Math.abs(x) > Math.abs(y);
    for (
        let box: Element | null = from;
        box !== null;
        box = box === layer ? null : box.parentElement
    ) {
        const { overflowX, overflowY, direction } = getComputedStyle(box);
        if (!/auto|scroll/.test(across ? overflowX : overflowY)) continue;

        // A pointer that goes down shows what is above.
        const before = across ? Math.abs(box.scrollLeft) : box.scrollTop;
        const room = across
            ? box.scrollWidth - box.clientWidth
            : box.scrollHeight - box.clientHeight;
        const backwards = across ? x > 0 !== (direction === "rtl") : y > 0;
        if (backwards ? before > 0 : room - before > 1) return true;
    }

    return false;
}
