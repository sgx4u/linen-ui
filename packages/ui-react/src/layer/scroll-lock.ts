/**
 * Locks the scrolling of a page while a modal layer is open. Focus trap
 * marks the layer with `data-scroll-lock` and writes no page style, so
 * the layer that draws it does.
 */

/** The lock of one page, or of one box in it. */
type LockType = {
    /** How many holders have not let go. */
    count: number;
    /** Puts the styles back. */
    readonly undo: () => void;
};

/** The lock of each page and box that is locked now. */
const locks = new WeakMap<Document | HTMLElement, LockType>();

/**
 * Stops `page` from scrolling while a layer is open.
 *
 * Several layers may hold the lock: the page scrolls again when the last
 * one lets go, with the inline styles it had before, though without an
 * `!important` on its overflow. A page that shows a scrollbar keeps the room of
 * it (`scrollbar-gutter`), so it does not shift sideways. A box inside the page
 * that scrolls is locked only when it is around `inside`.
 *
 * @returns How to let go of this hold. A second call does nothing.
 *
 * @example
 * const release = lockScroll(layer.ownerDocument);
 * // When the layer closes:
 * release();
 */
export function lockScroll(
    page: Document,
    inside?: Element | null,
): () => void {
    const held = [page, ...(inside ? boxesAround(inside) : [])].map((key) => {
        const lock = locks.get(key) ?? {
            count: 0,
            undo: hideOverflow(
                "documentElement" in key
                    ? [key.documentElement, key.body]
                    : [key],
            ),
        };
        locks.set(key, lock);
        lock.count += 1;

        return [key, lock] as const;
    });

    return () => {
        for (const [key, lock] of held.splice(0)) {
            lock.count -= 1;
            if (lock.count === 0) {
                lock.undo();
                locks.delete(key);
            }
        }
    };
}

/** Gives the boxes around `element` that scroll, or are locked, but the page. */
function boxesAround(element: Element): HTMLElement[] {
    const { body } = element.ownerDocument;
    const boxes: HTMLElement[] = [];
    for (
        let box = element.parentElement;
        box && box !== body;
        box = box.parentElement
    ) {
        const { overflowX, overflowY } = getComputedStyle(box);
        if (locks.has(box) || /auto|scroll/.test(overflowX + overflowY)) {
            boxes.push(box);
        }
    }

    return boxes;
}

/**
 * Hides the overflow of these elements, and returns how to put their inline
 * styles back. They are the root element and the body, or one box that scrolls.
 *
 * The window follows the root element, or the body when only that one sets an
 * overflow. When both do, the body is a box that scrolls by itself. So each one
 * that sets it is locked: locking the root element for a body that sets it alone
 * would make the body such a box, and the page would lose its place.
 */
function hideOverflow(
    elements: readonly [HTMLElement, ...HTMLElement[]],
): () => void {
    const before = elements.map((element) => ({
        element,
        width: element.clientWidth,
        sets: getComputedStyle(element).overflow !== "visible",
        styles: {
            overflowX: element.style.overflowX,
            overflowY: element.style.overflowY,
            scrollbarGutter: element.style.scrollbarGutter,
        },
    }));

    if (!before.some(({ sets }) => sets)) {
        elements[0].style.overflow = "hidden";
    }
    for (const { element, sets } of before) {
        if (sets) element.style.overflow = "hidden";
    }
    // The root element first: with its room kept, the body has its width again.
    // A gutter the page sets itself keeps the room already, and Chromium then
    // counts it in the width of the root element.
    for (const { element, width } of before) {
        if (
            element.clientWidth !== width &&
            getComputedStyle(element).scrollbarGutter === "auto"
        ) {
            element.style.scrollbarGutter = "stable";
        }
    }

    return () => {
        for (const { element, styles } of before) {
            Object.assign(element.style, styles);
        }
    };
}
