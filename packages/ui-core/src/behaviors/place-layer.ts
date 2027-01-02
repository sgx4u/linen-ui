/**
 * Where a small layer, such as a menu, goes beside the element it belongs to.
 * `placeLayer` is the arithmetic, and `followAnchor` applies it to a layer for
 * as long as it is open.
 */

/** The side of the anchor a layer is on. */
export type LayerSideType = "top" | "right" | "bottom" | "left";

/** Which edges of the layer and the anchor line up. */
export type LayerAlignType = "start" | "center" | "end";

/** The size of a box, in pixels. */
export type BoxSizeType = {
    /** The width. */
    readonly width: number;
    /** The height. */
    readonly height: number;
};

/** Where a layer goes, in pixels from the top left of the window. */
export type LayerPlaceType = {
    /** The distance from the left of the window. */
    readonly left: number;
    /** The distance from the top of the window. */
    readonly top: number;
    /** The side the layer is on, after it has moved to the other one. */
    readonly side: LayerSideType;
    /** The height there is for a layer on that side, inside the window. */
    readonly room: number;
};

/** What decides where a layer goes, apart from its size. */
export type LayerPositionType = {
    /**
     * The side of the anchor to be on. `start` is the left, and the right in a
     * page that reads right to left. `end` is the other one.
     *
     * @defaultValue `"bottom"`
     */
    readonly side?: LayerSideType | "start" | "end" | undefined;
    /**
     * Which edges line up: the starts, the centers or the ends. In a page that
     * reads right to left, the start of a layer above or below is its right.
     *
     * @defaultValue `"center"`
     */
    readonly align?: LayerAlignType | undefined;
    /**
     * The space between the anchor and the layer, in pixels.
     *
     * @defaultValue `6`
     */
    readonly gap?: number | undefined;
};

const opposite = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left",
} as const;

/** Gives the side of the window that `start` or `end` is. */
function sideOf(
    side: LayerSideType | "start" | "end",
    rightToLeft: boolean,
): LayerSideType {
    if (side === "start") return rightToLeft ? "right" : "left";
    if (side === "end") return rightToLeft ? "left" : "right";

    return side;
}

/** The space a layer keeps from the edges of the window, in pixels. */
const margin = 6;

/**
 * Gives where a layer goes beside its anchor.
 *
 * A layer that does not fit on its side goes to the opposite one when that has
 * more room. It is then moved along the anchor to stay inside the window, and
 * one that is larger than the window starts at its top left.
 *
 * @example
 * placeLayer({
 *     anchor: { left: 100, top: 100, width: 80, height: 32 },
 *     layer: { width: 200, height: 120 },
 *     view: { width: 1024, height: 768 },
 *     side: "bottom",
 *     align: "start",
 * }); // { left: 100, top: 138, side: "bottom", room: 624 }
 * @see {@link followAnchor} Keeps a layer there while the page moves.
 */
export function placeLayer(
    input: LayerPositionType & {
        /** The box of the anchor in the window. */
        readonly anchor: BoxSizeType & {
            /** The distance from the left of the window. */
            readonly left: number;
            /** The distance from the top of the window. */
            readonly top: number;
        };
        /** The size of the layer. */
        readonly layer: BoxSizeType;
        /** The size of the window. */
        readonly view: BoxSizeType;
        /**
         * Whether the page reads right to left.
         *
         * @defaultValue `false`
         */
        readonly rightToLeft?: boolean;
    },
): LayerPlaceType {
    const { anchor, layer, view, align = "center" } = input;
    const { gap = 6, rightToLeft = false } = input;
    const side = sideOf(input.side ?? "bottom", rightToLeft);
    const upright = side === "top" || side === "bottom";
    const rooms = {
        top: anchor.top - gap - margin,
        bottom: view.height - anchor.top - anchor.height - gap - margin,
        left: anchor.left - gap - margin,
        right: view.width - anchor.left - anchor.width - gap - margin,
    };
    const needed = upright ? layer.height : layer.width;
    const other = opposite[side];
    const chosen =
        rooms[side] < needed && rooms[other] > rooms[side] ? other : side;
    // An anchor that has scrolled out of the window has more beside it than that.
    const room = Math.max(
        0,
        Math.min(upright ? rooms[chosen] : Infinity, view.height - 2 * margin),
    );
    const height = Math.min(layer.height, room);

    /** How much of the difference in size is before the layer. */
    const part = { start: 0, center: 0.5, end: 1 }[align];
    /** Holds a layer of this size inside a window of that one. */
    const held = (place: number, size: number, viewSize: number): number =>
        Math.max(margin, Math.min(place, viewSize - size - margin));

    const places = {
        top: anchor.top - gap - height,
        bottom: anchor.top + anchor.height + gap,
        left: anchor.left - gap - layer.width,
        right: anchor.left + anchor.width + gap,
    };
    const left = upright
        ? anchor.left +
          (anchor.width - layer.width) * (rightToLeft ? 1 - part : part)
        : places[chosen];
    const top = upright
        ? places[chosen]
        : anchor.top + (anchor.height - layer.height) * part;

    return {
        left: held(left, layer.width, view.width),
        top: held(top, height, view.height),
        side: chosen,
        room,
    };
}

/**
 * Puts a layer beside its anchor and keeps it there while the page scrolls or
 * either of them changes size. Returns how to stop.
 *
 * The layer has to be `position: fixed`. It gets the inline styles `left` and
 * `top`, the attribute `data-side` with the side it is on, and custom properties
 * for its style sheet: `--anchor-width`, the width of the anchor, `--room`, the
 * height there is for the layer, `--arrow`, how far along the layer the middle of
 * the anchor is, kept off its corners, and `--origin`, a `transform-origin` that has the layer grow out
 * of the place that was pressed. They stay after the stop.
 *
 * @example
 * const stop = followAnchor({ anchor: button, layer: menu, align: "start" });
 * // When the menu closes:
 * stop();
 * @see {@link placeLayer} Gives the place alone.
 */
export function followAnchor(
    input: LayerPositionType & {
        /** The element the layer is beside. */
        readonly anchor: Element;
        /** The layer to move, which is `position: fixed`. */
        readonly layer: HTMLElement;
        /**
         * The bar the anchor is in, for a layer above or below it. The `gap` is
         * then kept from the bar, so all the layers of a bar are as far from it.
         */
        readonly bar?: Element | null | undefined;
        /**
         * Where the anchor was pressed, in pixels from its top left. It is the
         * middle of the anchor when left out, as for the keys.
         */
        readonly pressed?:
            | {
                  /** The distance from the left of the anchor. */
                  readonly left: number;
                  /** The distance from the top of the anchor. */
                  readonly top: number;
              }
            | undefined;
    },
): () => void {
    const { anchor, layer, bar, pressed, ...position } = input;
    const page = layer.ownerDocument;
    const view = page.defaultView as Window & typeof globalThis;

    /** Writes the place of the layer. */
    const place = (): void => {
        const box = anchor.getBoundingClientRect();
        const { top: edge, height } = (bar ?? anchor).getBoundingClientRect();
        const { left, top, side, room } = placeLayer({
            ...position,
            anchor: { left: box.left, width: box.width, top: edge, height },
            layer: {
                width: layer.offsetWidth,
                // The height it wants, also while the room of its last place holds
                // it in a smaller one. A layer that is lower than that room has a
                // limit of its own.
                height:
                    layer.offsetHeight >
                    parseFloat(layer.style.getPropertyValue("--room")) - 1
                        ? layer.offsetHeight -
                          layer.clientHeight +
                          layer.scrollHeight
                        : layer.offsetHeight,
            },
            view: {
                width: page.documentElement.clientWidth,
                height: view.innerHeight,
            },
            rightToLeft: view.getComputedStyle(anchor).direction === "rtl",
        });

        layer.dataset["side"] = side;
        layer.style.left = `${String(left)}px`;
        layer.style.top = `${String(top)}px`;
        layer.style.setProperty("--anchor-width", `${String(box.width)}px`);
        layer.style.setProperty("--room", `${String(room)}px`);
        const [middle, length] =
            side === "top" || side === "bottom"
                ? [box.left + box.width / 2 - left, layer.offsetWidth]
                : [box.top + box.height / 2 - top, layer.offsetHeight];
        // A wide anchor can have its middle beside the layer.
        const corner = Math.min(16, length / 2);
        const arrow = Math.min(Math.max(middle, corner), length - corner);
        layer.style.setProperty("--arrow", `${String(arrow)}px`);
        const from = pressed ?? { left: box.width / 2, top: box.height / 2 };
        layer.style.setProperty(
            "--origin",
            `${String(box.left + from.left - left)}px ${String(box.top + from.top - top)}px`,
        );
    };

    return follow(bar ? [anchor, layer, bar] : [anchor, layer], place);
}

/**
 * Lays a layer over an element, with some space around it, and keeps it there
 * while the page scrolls or the element changes size. Returns how to stop.
 *
 * The layer has to be `position: fixed`. It gets the inline styles `left`, `top`,
 * `width` and `height`, which stay after the stop.
 *
 * @example
 * const stop = coverElement({ target: button, layer: ring, padding: 6 });
 * // When the ring leaves:
 * stop();
 * @see {@link followAnchor} Puts a layer beside an element.
 */
export function coverElement(input: {
    /** The element to cover. */
    readonly target: Element;
    /** The layer to move, which is `position: fixed`. */
    readonly layer: HTMLElement;
    /** The space around the element, in pixels. */
    readonly padding: number;
}): () => void {
    const { target, layer, padding } = input;

    return follow([target], () => {
        const { left, top, width, height } = target.getBoundingClientRect();
        layer.style.left = `${String(left - padding)}px`;
        layer.style.top = `${String(top - padding)}px`;
        layer.style.width = `${String(width + 2 * padding)}px`;
        layer.style.height = `${String(height + 2 * padding)}px`;
    });
}

/**
 * Runs `place` now, on each scroll and resize of the page, when one of the
 * elements changes size, and when a box around the first one has moved by a
 * transition. Returns how to stop.
 */
function follow(
    elements: readonly [Element, ...Element[]],
    place: () => void,
): () => void {
    const page = elements[0].ownerDocument;
    const view = page.defaultView as Window & typeof globalThis;
    const listening = new view.AbortController();
    const { signal } = listening;
    const sizes = new view.ResizeObserver(place);

    place();
    for (const element of elements) sizes.observe(element);
    // Scrolling does not bubble, and any box around an element may scroll.
    page.addEventListener("scroll", place, { capture: true, signal });
    view.addEventListener("resize", place, { signal });
    // An element in a layer that is still growing, such as a menu around another,
    // gets its place when that is done.
    page.addEventListener(
        "transitionend",
        ({ target }) => {
            if ((target as Node).contains(elements[0])) place();
        },
        { signal },
    );

    return () => {
        listening.abort();
        sizes.disconnect();
    };
}
