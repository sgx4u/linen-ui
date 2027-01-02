/**
 * Makes the mouse wheel glide. A start function that returns a stop function;
 * call it in the browser. Importing this module does no work.
 */

import { flattenedParent, isRtl } from "linen-ui";
import type { ScrollAreaOrientationType } from "../../scroll-area/core/scroll-area-definition.js";

/** A distance or a place, in pixels. */
type PointType = { readonly x: number; readonly y: number };

/** What a turn of the wheel scrolls, in pixels. */
type DistanceType = PointType & {
    /** How far down an upright wheel goes that moves sideways instead. */
    readonly down: number;
};

/** Pixels a wheel moves for one line, in a browser that counts in lines. */
const wheelLinePx = 32;

/** Milliseconds in which the longest glide covers two thirds of what is left. */
const longestGlideMs = 360;

/** Pixels under which two places are the same, for rounding and zoom. */
const placeSlack = 1;

/** The turns of the wheel that `leaveWheel` leaves to the browser. */
const leftWheels = /* @__PURE__ */ new WeakSet<WheelEvent>();

/**
 * Makes each turn of the wheel inside `root` glide to its end, instead of
 * jumping there.
 *
 * It moves what the browser would have scrolled: the nearest element under the
 * pointer that can still go that way, `root` too, and otherwise one around
 * `root`, such as the page. It leaves these to the browser: a zoom with Ctrl, a
 * wheel another listener took or `leaveWheel` left, a field, an element that
 * snaps, an upright wheel of `horizontal` over a box inside that it can scroll up
 * or down, and everything under reduced motion. A press of the pointer or of a
 * key but Shift anywhere ends the glide, and so does a jump of the element to
 * another place.
 *
 * @returns A function that stops it.
 * @example
 * const stop = glideByWheel({ root, momentum: 0.5, orientation: "both" });
 * @see {@link leaveWheel} Keeps a part of `root` out of it.
 */
export function glideByWheel(input: {
    /** The element whose wheel it takes over. */
    readonly root: HTMLElement;
    /** How long it glides, over 0 and up to 1. */
    readonly momentum: number;
    /**
     * The direction it takes over. With `horizontal`, an upright wheel moves
     * sideways: down goes to the left where `root` reads right to left.
     */
    readonly orientation: ScrollAreaOrientationType;
}): () => void {
    const { root, momentum, orientation } = input;
    // Small values differ more, so the middle one feels like a light push.
    const glideMs = longestGlideMs * momentum ** 1.5;
    let frame = 0;
    let element: Element = root;
    let place: PointType = { x: 0, y: 0 };
    let target: PointType = place;
    /** Where the element was after the last move, as the browser rounds it. */
    let seen: PointType = place;

    /** Moves a part of the way to the target, and asks for the next frame. */
    const glide = (before: number): void => {
        frame = requestAnimationFrame((now) => {
            frame = 0;
            if (!isNear(placeOf(element), seen)) return;

            // The content may have become shorter.
            target = heldIn(element, target);
            const isLast = isNear(place, target);
            // A frame can have begun before the turn of the wheel it follows.
            const part = 1 - Math.exp(Math.min(0, before - now) / glideMs);
            place = isLast
                ? target
                : {
                      x: place.x + (target.x - place.x) * part,
                      y: place.y + (target.y - place.y) * part,
                  };
            element.scrollTo({
                left: place.x,
                top: place.y,
                behavior: "instant",
            });
            seen = placeOf(element);
            if (!isLast) glide(now);
        });
    };
    /** Turns a wheel into a glide of what it scrolls. */
    const onWheel = (event: WheelEvent): void => {
        // Inside a web component `target` is only its host.
        const start = event.composedPath()[0] as Element;
        if (
            // One that is part of a scroll of the page cannot be taken over.
            !event.cancelable ||
            event.defaultPrevented ||
            event.ctrlKey ||
            leftWheels.has(event) ||
            start.closest("input, select, textarea") !== null ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
        )
            return;

        const by = distanceOf(event, orientation, isRtl(root));
        const next = scrollerOf(start, by);
        if (next === undefined) return;

        event.preventDefault();
        const isGliding = frame !== 0 && next === element;
        if (!isGliding) {
            cancelAnimationFrame(frame);
            element = next;
            place = placeOf(next);
            target = place;
            seen = place;
        }
        target = heldIn(next, { x: target.x + by.x, y: target.y + by.y });
        if (!isGliding) glide(performance.now());
    };

    /** Ends the glide where it is. */
    const end = (): void => {
        cancelAnimationFrame(frame);
        frame = 0;
    };
    /** Ends it by any key but Shift, which is held for a glide sideways. */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== "Shift") end();
    };

    root.addEventListener("wheel", onWheel, { passive: false });
    // A press can start a smooth scroll, which moves too little at first to be
    // seen, and the next step of the glide would stop it.
    addEventListener("keydown", onKeyDown, true);
    addEventListener("pointerdown", end, true);

    return () => {
        root.removeEventListener("wheel", onWheel);
        removeEventListener("keydown", onKeyDown, true);
        removeEventListener("pointerdown", end, true);
        end();
    };
}

/**
 * Leaves each turn of the wheel inside `root` to the browser, also where a
 * `glideByWheel` around it would take it.
 *
 * @returns A function that stops it.
 * @example
 * const stop = leaveWheel(list);
 * @see {@link glideByWheel} Makes the wheel glide.
 */
export function leaveWheel(root: HTMLElement): () => void {
    /** Marks the wheel before it reaches what is around `root`. */
    const onWheel = (event: WheelEvent): void => {
        leftWheels.add(event);
    };
    root.addEventListener("wheel", onWheel, { passive: true });

    return () => {
        root.removeEventListener("wheel", onWheel);
    };
}

/** Where an element is scrolled to. */
function placeOf({ scrollLeft, scrollTop }: Element): PointType {
    return { x: scrollLeft, y: scrollTop };
}

/** True when two places are the same but for rounding. */
function isNear(one: PointType, other: PointType): boolean {
    return (
        Math.abs(one.x - other.x) < placeSlack &&
        Math.abs(one.y - other.y) < placeSlack
    );
}

/** The nearest place to `point` that `element` can scroll to. */
function heldIn(element: Element, point: PointType): PointType {
    const across = element.scrollWidth - element.clientWidth;
    const down = element.scrollHeight - element.clientHeight;
    // Content that starts at the right or the bottom scrolls from 0 down to
    // minus the size.
    const isFromRight = isRtl(element);
    const { display, flexDirection } = getComputedStyle(element);
    const isFromBottom =
        display.includes("flex") && flexDirection === "column-reverse";

    return {
        x: isFromRight
            ? Math.min(Math.max(point.x, -across), 0)
            : Math.min(Math.max(point.x, 0), across),
        y: isFromBottom
            ? Math.min(Math.max(point.y, -down), 0)
            : Math.min(Math.max(point.y, 0), down),
    };
}

/** True when `element` has room to scroll this far, or a part of it. */
function canMove(element: Element, x: number, y: number): boolean {
    const from = placeOf(element);

    return !isNear(from, heldIn(element, { x: from.x + x, y: from.y + y }));
}

/** The pixels a wheel scrolls, in the directions that are taken over. */
function distanceOf(
    event: WheelEvent,
    orientation: ScrollAreaOrientationType,
    isFromRight: boolean,
): DistanceType {
    const unit = [1, wheelLinePx, innerHeight][event.deltaMode] as number;
    // Some browsers turn the wheel sideways for Shift by themselves.
    const isTurned = event.shiftKey && event.deltaX === 0;
    const x = (isTurned ? event.deltaY : event.deltaX) * unit;
    const y = (isTurned ? 0 : event.deltaY) * unit;
    const isUpright = Math.abs(y) > Math.abs(x);

    if (orientation === "vertical")
        return { x: 0, y: isUpright ? y : 0, down: 0 };
    if (orientation === "horizontal")
        return isUpright
            ? { x: isFromRight ? -y : y, y: 0, down: y }
            : { x, y: 0, down: 0 };

    return { x, y, down: 0 };
}

/**
 * The element a wheel over `start` scrolls, from there up to the page. None when
 * nothing can go that way, or when the browser has to do it.
 */
function scrollerOf(start: Element, by: DistanceType): Element | undefined {
    const { body, documentElement, scrollingElement: page } = document;
    // While `html` says nothing of its overflow, that of `body` is the page's,
    // and the body itself does not scroll.
    const pageSource =
        getComputedStyle(documentElement).overflow === "visible"
            ? body
            : documentElement;

    for (
        let node: Node | null = start;
        node !== null;
        node = flattenedParent(node)
    ) {
        // A shadow root and the document do not scroll.
        if (node.nodeType !== 1) continue;

        const element = node as Element;
        const isPage = element === page;
        if (element === pageSource && !isPage) continue;

        const style = getComputedStyle(element);
        const overflow = isPage ? getComputedStyle(pageSource) : style;
        // The page scrolls unless its overflow is hidden, as behind a Dialog.
        const pattern = isPage ? /auto|scroll|visible/ : /auto|scroll/;
        const x = pattern.test(overflow.overflowX) ? by.x : 0;
        const y = pattern.test(overflow.overflowY) ? by.y : 0;
        const down = pattern.test(overflow.overflowY) ? by.down : 0;
        if (canMove(element, x, y))
            return style.scrollSnapType === "none" ? element : undefined;
        if (canMove(element, 0, down)) return undefined;

        const isKept =
            Math.abs(by.y) > Math.abs(by.x)
                ? y !== 0 && style.overscrollBehaviorY !== "auto"
                : x !== 0 && style.overscrollBehaviorX !== "auto";
        if (isKept) return undefined;
    }

    return undefined;
}
