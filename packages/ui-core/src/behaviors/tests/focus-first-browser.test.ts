import { afterEach, expect, test } from "vitest";
import { focusFirst, focusStopByKey } from "../focus-first.js";

afterEach(() => {
    document.body.replaceChildren();
    window.scrollTo(0, 0);
});

/** A layer far down the page with the markup in it. */
function layerWith(html: string): HTMLElement {
    document.body.innerHTML = `<div style="height:3000px"></div><div id="layer" tabindex="-1">${html}</div>`;

    return document.querySelector("#layer") as HTMLElement;
}

test("focus goes to the first control in the layer, without scrolling to it", () => {
    const layer = layerWith(
        `<button disabled>a</button><button id="b">b</button><button>c</button>`,
    );
    focusFirst(layer);

    expect(document.activeElement?.id).toBe("b");
    expect(window.scrollY).toBe(0);
});

test("a layer with no control takes the focus itself", () => {
    const layer = layerWith("Words");
    focusFirst(layer);

    expect(document.activeElement).toBe(layer);
    expect(window.scrollY).toBe(0);
});

/** A box that only scrolls, which Tab reaches in some browsers. */
const scrollBox = '<div id="scrolls" style="height:20px;overflow:auto"><p style="height:90px">a</p></div>';

test("a box that only scrolls is no control", () => {
    focusFirst(layerWith(`${scrollBox}<button id="b">b</button>`));
    expect(document.activeElement?.id).toBe("b");

    focusFirst(layerWith(scrollBox));
    expect(document.activeElement?.id).toBe("layer");
});

/** A shown popover with the markup in it, whose keys move the focus. */
function popoverWith(html: string): HTMLElement {
    document.body.innerHTML = `<div id="layer" popover="manual" tabindex="-1">${html}</div>`;
    const layer = document.querySelector("#layer") as HTMLElement;
    layer.showPopover();
    layer.addEventListener("keydown", (event) => {
        focusStopByKey(event, layer);
    });

    return layer;
}

/** Presses a key where the focus is, and gives the id of what has it then. */
function press(key: string): string | undefined {
    document.activeElement?.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );

    return document.activeElement?.id;
}

test("the arrows, Home and End go round the controls of a popover", () => {
    popoverWith(
        `<a id="a" href="#x">a</a><button disabled>-</button><input id="b" type="checkbox"><button id="c">c</button>`,
    ).focus();

    expect(press("ArrowDown")).toBe("a");
    expect(press("ArrowDown")).toBe("b");
    expect(press("ArrowDown")).toBe("c");
    expect(press("ArrowDown")).toBe("a");
    expect(press("ArrowUp")).toBe("c");
    expect(press("Home")).toBe("a");
    expect(press("End")).toBe("c");
    expect(press("Enter")).toBe("c");
});

test("the arrows pass over a box that only scrolls", () => {
    popoverWith(
        `<button id="a">a</button>${scrollBox}<button id="b">b</button>`,
    ).focus();

    expect(press("ArrowDown")).toBe("a");
    expect(press("ArrowDown")).toBe("b");
});

test("a key stays with a field, an inner layer and a control that uses it", () => {
    const layer = popoverWith(
        `<button id="a">a</button><input id="field"><button id="own">b</button><div id="inner" popover="manual"><button id="alone">c</button></div>`,
    );
    const focus = (id: string): void => {
        document.getElementById(id)?.focus();
    };
    layer.querySelector("#own")!.addEventListener("keydown", (event) => {
        event.preventDefault();
    });

    focus("field");
    expect(press("ArrowDown")).toBe("field");
    focus("own");
    expect(press("ArrowDown")).toBe("own");
    layer.querySelector<HTMLElement>("#inner")!.showPopover();
    focus("alone");
    expect(press("ArrowDown")).toBe("alone");
});

test("a popover with one control leaves the arrows to scroll it", () => {
    const layer = popoverWith(`<button id="a">a</button>`);
    focusFirst(layer);
    const event = new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
    });
    document.activeElement!.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
});
