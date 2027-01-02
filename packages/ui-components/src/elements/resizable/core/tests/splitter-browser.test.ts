import { afterEach, expect, test, vi } from "vitest";
import { bindSplitter } from "../splitter.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

/** Makes the markup the body and returns its first element. */
function put(html: string): HTMLElement {
    document.body.innerHTML = html;

    return document.body.firstElementChild as HTMLElement;
}

/** Sends a keydown and returns it, to read whether it was prevented. */
const key = (target: EventTarget, init: KeyboardEventInit): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        ...init,
    });
    target.dispatchEvent(event);

    return event;
};

test("a handle at the top of a shadow root moves in its host", () => {
    const host = put('<section style="display:block;width:200px"></section>');
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<div tabindex="0">h</div>';
    const handle = root.firstElementChild as HTMLElement;
    handle.setPointerCapture = vi.fn();
    const onMove = vi.fn();
    const stop = bindSplitter({
        handle,
        direction: "row",
        min: 0,
        max: 100,
        value: () => 50,
        onMove,
    });
    handle.dispatchEvent(new PointerEvent("pointerdown", { clientX: 100 }));
    handle.dispatchEvent(new PointerEvent("pointermove", { clientX: 120 }));
    expect(onMove.mock.calls).toEqual([[60]]);
    stop();
});

/** Binds `bindSplitter` to a handle in a 200 by 100 whole, starting at 50. */
function split(input: {
    direction: "row" | "column";
    dir?: "rtl";
    min?: number;
    max?: number;
}) {
    const whole = put(
        `<div dir="${input.dir ?? "ltr"}" style="width:200px;height:100px"><div tabindex="0"></div></div>`,
    );
    const handle = whole.firstElementChild as HTMLElement;
    let value = 50;
    const stop = bindSplitter({
        handle,
        direction: input.direction,
        min: input.min ?? 0,
        max: input.max ?? 100,
        value: () => value,
        onMove: (next) => (value = next),
    });
    // A made-up pointer cannot be captured.
    const capture = vi.fn();
    handle.setPointerCapture = capture;
    /** Sends a pointer event to the handle. */
    const point = (type: string, x: number, y = 0, button = 0) =>
        handle.dispatchEvent(
            new PointerEvent(type, {
                clientX: x,
                clientY: y,
                button,
                pointerId: 1,
            }),
        );

    return { whole, handle, stop, point, capture, value: () => value };
}

test("the keys move a splitter by one, by ten and to its limits", () => {
    const { handle, value, stop } = split({
        direction: "row",
        min: 20,
        max: 80,
    });
    for (const [name, expected] of [
        ["ArrowRight", 51],
        ["ArrowLeft", 50],
        ["PageDown", 60],
        ["PageUp", 50],
        ["Home", 20],
        ["ArrowLeft", 20],
        ["End", 80],
    ] as const) {
        expect(key(handle, { key: name }).defaultPrevented, name).toBe(true);
        expect(value(), name).toBe(expected);
    }

    expect(key(handle, { key: "ArrowDown" }).defaultPrevented).toBe(false);
    expect(key(handle, { key: "Home", altKey: true }).defaultPrevented).toBe(
        false,
    );
    expect(value()).toBe(80);
    stop();
    key(handle, { key: "Home" });
    expect(value()).toBe(80);
});

test("a column moves by the vertical arrows, and a right-to-left row the other way", () => {
    const column = split({ direction: "column" });
    key(column.handle, { key: "ArrowDown" });
    expect(column.value()).toBe(51);
    key(column.handle, { key: "ArrowUp" });
    expect(column.value()).toBe(50);
    column.point("pointerdown", 0, 10);
    column.point("pointermove", 0, 20);
    expect(column.value()).toBe(60);

    const rtl = split({ direction: "row", dir: "rtl" });
    key(rtl.handle, { key: "ArrowRight" });
    expect(rtl.value()).toBe(49);
    rtl.point("pointerdown", 100);
    rtl.point("pointermove", 80);
    expect(rtl.value()).toBe(59);
});

test("a drag moves a splitter from the press to the release", () => {
    const { point, value } = split({ direction: "row", max: 90 });
    point("pointermove", 150);
    point("pointerdown", 100, 0, 2);
    point("pointermove", 150);
    expect(value()).toBe(50);

    point("pointerdown", 100);
    point("pointermove", 133.333);
    expect(value()).toBe(66.67);
    point("pointermove", 1000);
    expect(value()).toBe(90);
    point("lostpointercapture", 1000);
    point("pointermove", 0);
    expect(value()).toBe(90);
});

test("a splitter leaves an arrow with a modifier alone, and hears nothing once stopped", () => {
    const added = vi.spyOn(EventTarget.prototype, "addEventListener");
    const { handle, point, value, stop } = split({ direction: "row" });
    const signals = added.mock.calls.map(
        ([, , options]) => (options as AddEventListenerOptions).signal,
    );
    added.mockRestore();
    expect(signals).toHaveLength(4);
    for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
        const press = key(handle, { key: "ArrowRight", [modifier]: true });
        expect(press.defaultPrevented).toBe(false);
    }
    expect(value()).toBe(50);

    stop();
    key(handle, { key: "ArrowRight" });
    point("pointerdown", 100);
    point("pointermove", 120);
    expect(value()).toBe(50);
    expect(document.activeElement).not.toBe(handle);
    expect(signals.every((signal) => signal?.aborted)).toBe(true);
});

test("a drag takes the pointer and the focus, selects no text, and follows a scaled page", () => {
    const { whole, handle, point, capture, value, stop } = split({
        direction: "row",
    });
    whole.style.cssText += ";transform:scale(.5);transform-origin:0 0";
    const press = new PointerEvent("pointerdown", {
        clientX: 50,
        cancelable: true,
        pointerId: 1,
    });
    handle.dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(handle);
    expect(capture).toHaveBeenCalledWith(1);

    // Ten of the hundred pixels the whole is drawn in.
    point("pointermove", 60);
    expect(value()).toBe(60);
    stop();
    point("pointermove", 80);
    expect(value()).toBe(60);
});

test("the vertical arrows of a right-to-left column are not turned around", () => {
    const { handle, value } = split({ direction: "column", dir: "rtl" });
    key(handle, { key: "ArrowDown" });
    expect(value()).toBe(51);
});

test("a press on a handle taller than the window does not scroll the page", () => {
    const { whole, point, stop } = split({ direction: "row" });
    whole.style.cssText += ";margin-top:300px;height:3000px";
    (whole.firstElementChild as HTMLElement).style.height = "3000px";
    scrollTo(0, 0);
    point("pointerdown", 100, 310);
    expect(scrollY).toBe(0);
    stop();
});
