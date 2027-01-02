import { afterEach, expect, test, vi } from "vitest";
import { focusByKey } from "../list-keys.js";

afterEach(() => {
    document.body.replaceChildren();
});

/** A row of four buttons, the second and third disabled in the two ways. */
function row(dir = "ltr") {
    document.body.innerHTML = `<div dir="${dir}"><button>a</button><button disabled>b</button><button aria-disabled="true">c</button><button>d</button></div>`;

    return [...document.querySelectorAll("button")];
}

/** A key press as `focusByKey` reads it. */
function press(key: string, held: Partial<KeyboardEventInit> = {}) {
    const event = new KeyboardEvent("keydown", {
        key,
        cancelable: true,
        ...held,
    });
    vi.spyOn(event, "preventDefault");

    return event;
}

test("an arrow moves focus over disabled items and stops the page from scrolling", () => {
    const items = row();
    items[0]?.focus();
    const down = press("ArrowDown");

    expect(focusByKey(down, items)).toBe(items[3]);
    expect(document.activeElement).toBe(items[3]);
    expect(down.preventDefault).toHaveBeenCalled();
    expect(focusByKey(press("ArrowDown"), items)).toBe(items[0]);
    expect(focusByKey(press("ArrowDown"), items, { loop: false })).toBe(
        items[3],
    );
    expect(focusByKey(press("ArrowDown"), items, { loop: false })).toBe(
        items[3],
    );
});

test("the arrows of a row are mirrored in a page that reads right to left", () => {
    const items = row("rtl");

    expect(
        focusByKey(press("ArrowLeft"), items, { orientation: "horizontal" }),
    ).toBe(items[0]);
    expect(
        focusByKey(press("ArrowLeft"), items, { orientation: "horizontal" }),
    ).toBe(items[3]);
});

test.each([
    ["Enter", {}],
    ["ArrowDown", { altKey: true }],
    ["ArrowDown", { ctrlKey: true }],
    ["ArrowDown", { metaKey: true }],
])("the key %s with %o moves nothing", (key, held) => {
    const items = row();
    items[0]?.focus();
    const event = press(key, held);

    expect(focusByKey(event, items)).toBeUndefined();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(items[0]);
});

test("a list with nothing enabled moves nothing", () => {
    const items = row().slice(1, 3);

    expect(focusByKey(press("Home"), items)).toBeUndefined();
});

test.each(["display: none", "visibility: hidden"])(
    "an item with %s is passed over",
    (style) => {
        const items = row();
        items[3]?.setAttribute("style", style);
        const last = document.createElement("button");
        items[3]?.after(last);
        items[0]?.focus();

        expect(focusByKey(press("ArrowDown"), [...items, last])).toBe(last);
        last.hidden = true;
        items[0]?.focus();
        expect(focusByKey(press("End"), [...items, last])).toBe(items[0]);
    },
);
