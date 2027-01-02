/**
 * Where the caret of a text field is on the screen, and keeping a layer there.
 * A browser does not tell it, so a hidden copy of the field is measured.
 */

import { isRtl, placeLayer } from "linen-ui";

/** A text field that has a caret. */
export type CaretFieldType = HTMLInputElement | HTMLTextAreaElement;

/** The place of the caret in the window, in pixels. */
export type CaretPositionType = {
    /** The distance from the left of the window. */
    readonly left: number;
    /** The distance from the top of the window. */
    readonly top: number;
    /** The height of the line. */
    readonly height: number;
};

/** The styles of a field that decide where its words are. */
const copied = [
    "direction",
    "font-family",
    "font-size",
    "font-style",
    "font-variant",
    "font-weight",
    "font-stretch",
    "letter-spacing",
    "line-height",
    "overflow-wrap",
    "padding-top",
    "padding-right",
    "padding-bottom",
    "padding-left",
    "border-top-width",
    "border-right-width",
    "border-bottom-width",
    "border-left-width",
    "tab-size",
    "text-align",
    "text-indent",
    "text-transform",
    "white-space",
    "word-break",
    "word-spacing",
];

/**
 * Gives where the character at `index` of a field is in the window.
 *
 * For an `input` the line is as high as the field. The result stays inside the
 * field, also when the text has scrolled the place out of view.
 *
 * @example
 * const { left, top } = caretPosition(textarea, textarea.selectionStart);
 */
export function caretPosition(
    field: CaretFieldType,
    index: number,
): CaretPositionType {
    const page = field.ownerDocument;
    const style = getComputedStyle(field);
    const oneLine = field.localName === "input";
    const mirror = page.createElement("div");
    for (const name of copied) {
        mirror.style.setProperty(name, style.getPropertyValue(name));
    }
    const border =
        parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
    Object.assign(mirror.style, {
        position: "absolute",
        visibility: "hidden",
        top: "0",
        left: "-9999px",
        boxSizing: "border-box",
        borderStyle: "solid",
        // Without the scrollbar of the field, which takes room from the words.
        width: `${String(field.clientWidth + border)}px`,
        whiteSpace: oneLine ? "pre" : style.whiteSpace,
    });
    mirror.textContent = field.value.slice(0, index);
    const mark = page.createElement("span");
    mark.textContent = field.value.slice(index) || ".";
    mirror.append(mark);
    page.body.append(mirror);

    const from = mirror.getBoundingClientRect();
    const at = mark.getClientRects()[0] as DOMRect;
    const x = (isRtl(field) ? at.right : at.left) - from.left;
    const y = at.top - from.top;
    mirror.remove();

    const box = field.getBoundingClientRect();
    /** Holds a place inside the field. */
    const held = (place: number, start: number, end: number): number =>
        Math.min(Math.max(place, start), end);
    const height = oneLine ? box.height : Math.min(at.height, box.height);

    return {
        left: held(box.left + x - field.scrollLeft, box.left, box.right),
        top: oneLine
            ? box.top
            : held(box.top + y - field.scrollTop, box.top, box.bottom - height),
        height,
    };
}

/**
 * Puts a `position: fixed` layer at the character at `index` of a field, and
 * keeps it there while the page or the field scrolls or changes size. It stays
 * inside what is seen of the window, also above the keyboard of a phone, and
 * goes above the line when there is more room there. Returns how to stop.
 *
 * The layer gets the inline styles `left` and `top`, and the custom properties
 * `--room`, the height there is for it, and `--origin`.
 *
 * @example
 * const stop = followCaret({ field: textarea, layer, index: 4 });
 * // When the layer closes:
 * stop();
 * @see {@link caretPosition} Gives the place alone.
 */
export function followCaret({
    field,
    layer,
    index,
}: {
    /** The field with the caret. */
    readonly field: CaretFieldType;
    /** The layer to move. */
    readonly layer: HTMLElement;
    /** Which character of the field's text the layer is beside. */
    readonly index: number;
}): () => void {
    const view = field.ownerDocument.defaultView as Window & typeof globalThis;
    // Only a window that is gone has none, and a field on the page has a window.
    const seen = view.visualViewport as VisualViewport;

    /** Writes the place of the layer. */
    const place = (): void => {
        // The height the layer wants, before it is held in the room.
        layer.style.removeProperty("--room");
        const { offsetLeft, offsetTop } = seen;
        const caret = caretPosition(field, index);
        const rightToLeft = isRtl(field);
        const { left, top, side, room } = placeLayer({
            anchor: {
                left: caret.left - offsetLeft,
                top: caret.top - offsetTop,
                width: 0,
                height: caret.height,
            },
            layer: { width: layer.offsetWidth, height: layer.offsetHeight },
            view: { width: seen.width, height: seen.height },
            side: "bottom",
            align: "start",
            rightToLeft,
        });
        layer.style.left = `${String(left + offsetLeft)}px`;
        layer.style.top = `${String(top + offsetTop)}px`;
        layer.style.setProperty("--room", `${String(room)}px`);
        layer.style.setProperty(
            "--origin",
            `${rightToLeft ? "100%" : "0"} ${side === "top" ? "100%" : "0"}`,
        );
    };

    const listening = new view.AbortController();
    const { signal } = listening;
    const sizes = new view.ResizeObserver(place);
    place();
    sizes.observe(field);
    field.ownerDocument.addEventListener(
        "scroll",
        ({ target }) => {
            // The list itself scrolls as the keys move in it.
            if (!layer.contains(target as Node)) place();
        },
        { capture: true, signal },
    );
    view.addEventListener("resize", place, { signal });
    seen.addEventListener("resize", place, { signal });
    seen.addEventListener("scroll", place, { signal });

    return () => {
        listening.abort();
        sizes.disconnect();
    };
}
