import { expect, test } from "vitest";
import { scrollOffsetOfIndex, visibleWindow } from "../visible-window.js";

const list = {
    count: 100,
    itemSize: 10,
    scrollOffset: 0,
    viewSize: 50,
    overscan: 0,
};

test("the window is the items in the view and the overscan on each side", () => {
    expect(visibleWindow(list)).toEqual({ start: 0, end: 5 });
    expect(visibleWindow({ ...list, scrollOffset: 105, overscan: 2 })).toEqual({
        start: 8,
        end: 18,
    });
    expect(visibleWindow({ ...list, scrollOffset: 950, overscan: 2 })).toEqual({
        start: 93,
        end: 100,
    });
});

test("a list that became shorter than the scroll offset has no window past its end", () => {
    expect(visibleWindow({ ...list, count: 3, scrollOffset: 500 })).toEqual({
        start: 3,
        end: 3,
    });
    expect(visibleWindow({ ...list, count: 0 })).toEqual({ start: 0, end: 0 });
});

test("a list the page has not scrolled to yet has an empty window", () => {
    expect(visibleWindow({ ...list, scrollOffset: -30 })).toEqual({
        start: 0,
        end: 2,
    });
    expect(visibleWindow({ ...list, scrollOffset: -80 })).toEqual({
        start: 0,
        end: 0,
    });
});

test("an item is scrolled to the start, center or end, inside the list", () => {
    /** The offset for an item of a list of 100 in a view of five. */
    const at = (index: number, align: "start" | "center" | "end") =>
        scrollOffsetOfIndex({
            index,
            align,
            count: 100,
            itemSize: 10,
            viewSize: 50,
        });

    expect(at(20, "start")).toBe(200);
    expect(at(20, "center")).toBe(180);
    expect(at(20, "end")).toBe(160);
    expect(at(0, "end")).toBe(0);
    expect(at(99, "start")).toBe(950);
    // A list shorter than the view does not scroll.
    expect(
        scrollOffsetOfIndex({
            index: 1,
            align: "start",
            count: 2,
            itemSize: 10,
            viewSize: 50,
        }),
    ).toBe(0);
});
