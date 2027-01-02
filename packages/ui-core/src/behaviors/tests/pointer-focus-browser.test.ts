import { afterEach, expect, test } from "vitest";
import { watchPointerFocus } from "../pointer-focus.js";

const stops: (() => void)[] = [];

afterEach(() => {
    for (const stop of stops.splice(0)) stop();
});

/** Whether the page has the mark of the pointer. */
const isMarked = (): boolean =>
    document.documentElement.hasAttribute("data-pointer-input");

/** Presses the pointer on the page. */
const point = (): boolean =>
    document.body.dispatchEvent(new PointerEvent("pointerdown"));

/** Presses a key on the page. */
const type = (key: string): boolean =>
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key }));

test("the pointer marks the page until a key that navigates", () => {
    stops.push(watchPointerFocus(document));
    expect(isMarked()).toBe(false);

    for (const key of ["Tab", "ArrowLeft", "Home", "End", "PageDown"]) {
        point();
        expect(isMarked()).toBe(true);
        for (const other of ["a", "Escape", "Shift", "Enter", " "]) type(other);
        expect(isMarked()).toBe(true);
        type(key);
        expect(isMarked(), key).toBe(false);
    }
});

test("the page is watched until the last caller stops", () => {
    const first = watchPointerFocus(document);
    const second = watchPointerFocus(document);
    stops.push(first, second);
    point();

    first();
    first();
    expect(isMarked()).toBe(true);
    type("Tab");
    expect(isMarked()).toBe(false);

    point();
    second();
    expect(isMarked()).toBe(false);
    point();
    expect(isMarked()).toBe(false);

    stops.push(watchPointerFocus(document));
    point();
    expect(isMarked()).toBe(true);
});
