import { afterEach, expect, test, vi } from "vitest";
import { dragScroll } from "../drag-scroll.js";

afterEach(() => {
    document.body.replaceChildren();
});

/** A box of 100 by 100 that scrolls, with a button in a wider and taller content. */
function box() {
    document.body.innerHTML = `<div id="box" style="width:100px;height:100px;overflow:auto;scroll-snap-type:none"><div style="width:600px;height:600px"><button>go</button></div></div>`;
    const element = document.querySelector("#box") as HTMLElement;
    element.style.removeProperty("scroll-snap-type");
    const capture = vi.fn();
    element.setPointerCapture = capture;
    const button = element.querySelector("button") as HTMLElement;
    const onClick = vi.fn();
    button.addEventListener("click", onClick);
    const stop = dragScroll(element);
    /** Sends a mouse pointer event with the main button held. */
    const point = (
        type: string,
        x: number,
        y: number,
        init: PointerEventInit = {},
    ) =>
        button.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                pointerType: "mouse",
                pointerId: 1,
                button: 0,
                buttons: 1,
                clientX: x,
                clientY: y,
                ...init,
            }),
        );
    /** Clicks the button; `false` means the click was prevented. */
    const click = () =>
        button.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true }),
        );
    const scrolled = () => [element.scrollLeft, element.scrollTop];

    return { element, capture, onClick, stop, point, click, scrolled, button };
}

test("the mouse drags the box, which does not snap while it does", () => {
    const { element, capture, point, scrolled } = box();
    point("pointerdown", 80, 80);
    // A click also moves the mouse a little.
    point("pointermove", 77, 80);
    expect(scrolled()).toEqual([0, 0]);
    expect(capture).not.toHaveBeenCalled();

    point("pointermove", 50, 60);
    point("pointermove", 40, 55);

    expect(scrolled()).toEqual([40, 25]);
    expect(capture).toHaveBeenCalledExactlyOnceWith(1);
    expect(element.style.scrollSnapType).toBe("none");
    expect(element.style.cursor).toBe("grabbing");

    point("pointerup", 40, 55);
    expect(element.style.scrollSnapType).toBe("");
    expect(element.style.cursor).toBe("");
    point("pointermove", 0, 0);
    expect(scrolled()).toEqual([40, 25]);
});

test("the click that ends a drag does not reach what is under it, and a later one does", () => {
    const { onClick, point, click } = box();
    point("pointerdown", 80, 80);
    point("pointermove", 40, 80);
    point("pointerup", 40, 80);

    expect(click()).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
    // A click by a key has no press before it.
    expect(click()).toBe(true);
    expect(onClick).toHaveBeenCalledOnce();
});

test("a press that does not move is a click", () => {
    const { onClick, point, click } = box();
    point("pointerdown", 80, 80);
    point("pointerup", 80, 80);

    expect(click()).toBe(true);
    expect(onClick).toHaveBeenCalledOnce();
});

test.each([
    ["a finger", { pointerType: "touch" }],
    ["another button", { button: 2, buttons: 2 }],
])("%s does not drag the box", (_, init) => {
    const { point, scrolled } = box();
    point("pointerdown", 80, 80, init);
    point("pointermove", 20, 20, init);

    expect(scrolled()).toEqual([0, 0]);
});

test("a button let go outside the box before the drag began does not leave it dragging", () => {
    const { element, point, scrolled } = box();
    point("pointerdown", 98, 50);
    // The release was outside, so the box only sees the mouse come back.
    point("pointermove", 40, 50, { button: -1, buttons: 0 });

    expect(scrolled()).toEqual([0, 0]);
    expect(element.style.cursor).toBe("");
});

test("a cancelled pointer ends the drag", () => {
    const { element, point } = box();
    point("pointerdown", 80, 80);
    point("pointermove", 40, 80);
    point("pointercancel", 40, 80);

    expect(element.style.cursor).toBe("");
});

test("a picture or a link inside is not dragged itself", () => {
    const { button } = box();
    const drag = new DragEvent("dragstart", {
        bubbles: true,
        cancelable: true,
    });
    button.dispatchEvent(drag);

    expect(drag.defaultPrevented).toBe(true);
});

test("stopping ends a drag in progress and listens no more", () => {
    const { element, stop, point, scrolled } = box();
    point("pointerdown", 80, 80);
    point("pointermove", 40, 80);
    stop();

    expect(element.style.cursor).toBe("");
    expect(element.style.scrollSnapType).toBe("");
    point("pointerdown", 80, 80);
    point("pointermove", 20, 80);
    expect(scrolled()).toEqual([40, 0]);
});
