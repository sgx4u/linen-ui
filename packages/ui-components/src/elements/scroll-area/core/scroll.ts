/**
 * What a scrolling region needs beyond CSS: following its end while
 * content arrives, moving sideways by an upright wheel, taking the wheel over
 * what lies on it, and knowing which edges hide content. Each is a start
 * function that returns a stop function; call it in the browser.
 * Importing this module does no work.
 */

import { isRtl } from "linen-ui";
import { watchContent } from "./watch-content.js";

/** Which edges of a region have content beyond them. */
export type OverflowEdgesType = {
    /** Content is hidden above. */
    readonly top: boolean;
    /** Content is hidden on the right. */
    readonly right: boolean;
    /** Content is hidden below. */
    readonly bottom: boolean;
    /** Content is hidden on the left. */
    readonly left: boolean;
};

/** Pixels from the end from which scrolling back starts following again. */
const followDistance = 24;

/** Milliseconds a person's own scroll gets to move the region. */
const inputHoldMs = 200;

/** Milliseconds without a move after which the next one is a new scroll. */
const newScrollGapMs = 100;

/** What a person scrolls with, before the region has moved. */
const scrollInputEvents = ["wheel", "touchmove", "keydown"];

/** Pixels a wheel moves for one line, in a browser that counts in lines. */
const wheelLinePx = 32;

/** Milliseconds in which a glide covers about two thirds of what is left. */
const glideMs = 60;

/** Pixels a position may be off its edge, by rounding and zoom. */
const edgeSlack = 2;

/**
 * Keeps `region` scrolled to its end as content arrives.
 *
 * It scrolls to the end at once. Scrolling up stops it, and scrolling back
 * to within 24 pixels of the end, or of where the end was when that scroll
 * began, starts it again. So does content that shrinks until its end is in
 * view, as a log that is cleared. While it follows, a scroll by a script is not
 * smooth, unless the call itself asks for it. `region` is an element that
 * scrolls, not the page, whose scroll it does not hear, nor a `column-reverse`
 * box, which keeps its end in view by itself.
 *
 * @returns A function that stops following.
 * @example
 * const stop = followScrollEnd(log);
 * log.append("A new line");
 * @see {@link watchOverflowEdges} Reports which edges hide content.
 */
export function followScrollEnd(region: HTMLElement): () => void {
    const { overflowAnchor, scrollBehavior } = region.style;
    let following = false;
    let lastTop = 0;
    let endAtStart = 0;
    let endAtInput = 0;
    let movedAt = 0;
    let inputTimer: ReturnType<typeof setTimeout> | undefined;

    /** True while the region is not drawn: it has no sizes and no place then. */
    const isHidden = (): boolean => region.getClientRects().length === 0;
    /** Pixels of content below what is shown. */
    const pixelsBelow = (): number =>
        region.scrollHeight - region.clientHeight - region.scrollTop;
    /**
     * Follows, or not. The browser keeps what is read in place by a scroll of
     * its own when content above it goes, which reads as a move up. So that is
     * off while following, and back for a person who reads older content. So is
     * a smooth scroll: it moves the region a little later, and content that
     * arrives before then would take the region to the end again.
     */
    const setFollowing = (next: boolean): void => {
        following = next;
        region.style.overflowAnchor = next ? "none" : overflowAnchor;
        region.style.scrollBehavior = next ? "auto" : scrollBehavior;
    };
    /** Scrolls to the end while following, or when it is there already. */
    const scrollToEnd = (): void => {
        if (inputTimer !== undefined || isHidden()) return;
        // The `scroll` event of a move comes later than content that arrives.
        onScroll();
        if (!following && pixelsBelow() <= edgeSlack) setFollowing(true);
        if (!following) return;

        region.scrollTo({ top: region.scrollHeight, behavior: "instant" });
        lastTop = region.scrollTop;
    };
    /** Starts or stops following by where the region is scrolled. */
    const onScroll = (): void => {
        const { scrollTop } = region;
        // Content that arrives moves the end away and not the position.
        if (scrollTop === lastTop || isHidden()) return;

        // The browser glides to where the end was when End was pressed, while
        // more arrives, so that place is what a move down has to reach.
        const now = performance.now();
        const isDown = scrollTop > lastTop;
        if (!isDown || now - movedAt > newScrollGapMs) {
            endAtStart = scrollTop + pixelsBelow();
            // The first move comes a little later than the key press.
            if (inputTimer !== undefined) {
                endAtStart = Math.min(endAtStart, endAtInput);
            }
        }
        movedAt = now;
        lastTop = scrollTop;
        // A move up is the person leaving, by however little.
        if (isDown && scrollTop >= endAtStart - followDistance)
            setFollowing(true);
        else if (!isDown && pixelsBelow() > edgeSlack) setFollowing(false);
    };

    /** Holds following back until the input has moved the region, or not. */
    const onInput = (): void => {
        if (inputTimer !== undefined) return;

        endAtInput = region.scrollTop + pixelsBelow();
        inputTimer = setTimeout(() => {
            inputTimer = undefined;
            scrollToEnd();
        }, inputHoldMs);
    };

    setFollowing(true);
    scrollToEnd();
    region.addEventListener("scroll", onScroll);
    for (const type of scrollInputEvents) {
        region.addEventListener(type, onInput, { passive: true });
    }
    const stopWatching = watchContent(region, scrollToEnd);

    return () => {
        region.removeEventListener("scroll", onScroll);
        for (const type of scrollInputEvents) {
            region.removeEventListener(type, onInput);
        }
        clearTimeout(inputTimer);
        stopWatching();
        setFollowing(false);
    };
}

/**
 * Moves `region` sideways when an upright wheel turns over it.
 *
 * It glides, or jumps under reduced motion. At either end the
 * page stays still, unless `pageAtEnd` lets the wheel scroll it on. A row that
 * hides nothing leaves the wheel to the page. A wheel or a trackpad that moves sideways, a zoom with Ctrl, and a
 * wheel over anything that scrolls up and down, the region too, stay with the
 * browser.
 *
 * @returns A function that stops it.
 * @example
 * const stop = scrollAcrossByWheel({ region: row, pageAtEnd: true });
 * @see {@link watchOverflowEdges} Reports which edges hide content.
 */
export function scrollAcrossByWheel(input: {
    /** The element that scrolls sideways. */
    readonly region: HTMLElement;
    /** Whether the wheel scrolls the page once the region is at its end. */
    readonly pageAtEnd: boolean;
}): () => void {
    const { region, pageAtEnd } = input;
    let frame = 0;
    let position = 0;
    let target = 0;

    /** Moves a part of the way to the target, and asks for the next frame. */
    const glide = (before: number): void => {
        frame = requestAnimationFrame((now) => {
            const left = target - position;
            const isLast =
                Math.abs(left) < 1 ||
                matchMedia("(prefers-reduced-motion: reduce)").matches;
            position = isLast
                ? target
                : // A frame can have begun before the turn of the wheel it follows.
                  position +
                  left * (1 - Math.exp(Math.min(0, before - now) / glideMs));
            region.scrollTo({ left: position, behavior: "instant" });
            frame = 0;
            if (!isLast) glide(now);
        });
    };
    /** Turns an upright wheel into a move sideways. */
    const onWheel = (event: WheelEvent): void => {
        const { deltaX, deltaY, deltaMode } = event;
        if (
            // One that is part of a scroll of the page cannot be taken over.
            !event.cancelable ||
            event.defaultPrevented ||
            event.ctrlKey ||
            event.shiftKey ||
            Math.abs(deltaX) >= Math.abs(deltaY) ||
            scrollsDown(event.target as Element, region)
        )
            return;

        const unit = [1, wheelLinePx, region.clientWidth][deltaMode] as number;
        const across = region.scrollWidth - region.clientWidth;
        // A right-to-left text scrolls from 0 down to minus the size.
        const isFromRight = isRtl(region);
        const from = frame === 0 ? region.scrollLeft : target;
        const next = Math.min(
            Math.max(
                from + deltaY * unit * (isFromRight ? -1 : 1),
                isFromRight ? -across : 0,
            ),
            isFromRight ? 0 : across,
        );
        // A zoomed page stops a part of a pixel before its end.
        const isAtEnd = Math.abs(next - from) < 1;
        if (across < 1 || (isAtEnd && pageAtEnd)) return;

        event.preventDefault();
        if (isAtEnd) return;

        target = next;
        if (frame !== 0) return;

        position = from;
        glide(performance.now());
    };

    region.addEventListener("wheel", onWheel, { passive: false });

    return () => {
        region.removeEventListener("wheel", onWheel);
        cancelAnimationFrame(frame);
    };
}

/**
 * Gives `region` the wheel that turns over something that lies on it, such as a
 * fade, which the browser would take for a scroll of the page.
 *
 * What listens for a wheel on the region hears it first, and can take it. Where
 * the region cannot move any further, the page scrolls. A zoom with Ctrl stays
 * with the browser.
 *
 * @returns A function that stops it.
 * @example
 * const stop = passWheelOn({ from: fade, region: () => list });
 * @see {@link scrollAcrossByWheel} Moves a region sideways by an upright wheel.
 */
export function passWheelOn(input: {
    /** The element that lies on the region, inside it or beside it in the page. */
    readonly from: HTMLElement;
    /** Gives the element that scrolls, at each turn of the wheel. */
    readonly region: () => HTMLElement;
}): () => void {
    const { from, region } = input;

    /** Sends the wheel to the region, and scrolls it when nothing took it. */
    const onWheel = (event: WheelEvent): void => {
        if (!event.cancelable || event.ctrlKey) return;

        const box = region();
        const { scrollLeft, scrollTop } = box;
        // What is around both hears the one that is sent, and not this one too.
        event.stopPropagation();
        if (box.dispatchEvent(new WheelEvent("wheel", event))) {
            const { overflowX, overflowY } = getComputedStyle(box);
            /** Pixels of a turn, on an axis that a person can scroll. */
            const pixels = (turn: number, size: number, overflow: string) =>
                /auto|scroll/.test(overflow)
                    ? turn * ([1, wheelLinePx, size][event.deltaMode] as number)
                    : 0;
            box.scrollBy({
                left: pixels(event.deltaX, box.clientWidth, overflowX),
                top: pixels(event.deltaY, box.clientHeight, overflowY),
                behavior: "instant",
            });
            if (box.scrollLeft === scrollLeft && box.scrollTop === scrollTop)
                return;
        }
        event.preventDefault();
    };

    from.addEventListener("wheel", onWheel, { passive: false });

    return () => {
        from.removeEventListener("wheel", onWheel);
    };
}

/** True when `region`, or a box in it around `element`, scrolls up and down. */
function scrollsDown(element: Element, region: Element): boolean {
    for (
        let box: Element | null = element;
        box !== null;
        box = box === region ? null : box.parentElement
    ) {
        if (
            box.scrollHeight - box.clientHeight > edgeSlack &&
            /auto|scroll/.test(getComputedStyle(box).overflowY)
        )
            return true;
    }

    return false;
}

/**
 * Reports which edges of a region hide content.
 *
 * Calls `onChange` at once, and again each time one of the edges changes, by
 * scrolling or by a change of the content or its size. A size that CSS alone
 * changes deeper than a child of the region, as on `:hover` or by a transition,
 * is read at the next change or scroll. A vertical writing mode is not read.
 *
 * @returns A function that stops the calls.
 * @example
 * const stop = watchOverflowEdges({
 *     region,
 *     onChange: ({ bottom }) => {
 *         region.toggleAttribute("data-more", bottom);
 *     },
 * });
 * @see {@link followScrollEnd} Keeps a region scrolled to its end.
 */
export function watchOverflowEdges(input: {
    /** The element that scrolls; not the page, whose scroll it does not hear. */
    readonly region: HTMLElement;
    /** Called with the edges. */
    readonly onChange: (edges: OverflowEdgesType) => void;
}): () => void {
    const { region, onChange } = input;
    let shown = "";

    /** Reads the edges and reports them when they differ. */
    const reportEdges = (): void => {
        const across = region.scrollWidth - region.clientWidth;
        const down = region.scrollHeight - region.clientHeight;
        // Content that starts at the right or the bottom, by its direction or
        // by a reversed flex layout, scrolls from 0 down to minus the size.
        const { display, flexDirection } = getComputedStyle(region);
        const flex = display.includes("flex") ? flexDirection : "";
        const fromRight = isRtl(region) !== (flex === "row-reverse");
        const left = region.scrollLeft + (fromRight ? across : 0);
        const top = region.scrollTop + (flex === "column-reverse" ? down : 0);
        const edges = {
            top: top > edgeSlack,
            right: across - left > edgeSlack,
            bottom: down - top > edgeSlack,
            left: left > edgeSlack,
        };
        const key = Object.values(edges).join();
        if (key === shown) return;

        shown = key;
        onChange(edges);
    };

    reportEdges();
    region.addEventListener("scroll", reportEdges);
    const stopWatching = watchContent(region, reportEdges);

    return () => {
        region.removeEventListener("scroll", reportEdges);
        stopWatching();
    };
}
