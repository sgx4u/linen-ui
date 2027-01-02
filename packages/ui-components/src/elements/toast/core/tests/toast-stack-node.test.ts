import { expect, test } from "vitest";
import type { ToastType } from "../toast-queue.js";
import { stackToasts } from "../toast-stack.js";

/** A message with this id. */
function toast(id: number, leaving = false): ToastType {
    return { id, title: "Saved", status: "neutral", leaving };
}

const heights = new Map([
    [1, 50],
    [2, 100],
    [3, 60],
    [4, 40],
]);
const four = [toast(1), toast(2), toast(3), toast(4)];

test("the pile has the newest in front, two edges behind it, and the height of the front one", () => {
    const { places, height } = stackToasts({
        toasts: four,
        heights,
        open: false,
    });

    expect(height).toBe(40);
    expect(places.get(4)).toEqual({
        offset: 0,
        scale: 1,
        height: 40,
        behind: false,
        hidden: false,
    });
    expect(places.get(3)).toMatchObject({
        offset: 10,
        scale: 0.95,
        height: 40,
        behind: true,
        hidden: false,
    });
    expect(places.get(2)).toMatchObject({
        offset: 20,
        scale: 0.9,
        hidden: false,
    });
    expect(places.get(1)).toMatchObject({
        offset: 20,
        scale: 0.9,
        hidden: true,
    });
});

test("the open list has every message whole, with a gap between them", () => {
    const { places, height } = stackToasts({
        toasts: four,
        heights,
        open: true,
    });

    expect([4, 3, 2, 1].map((id) => places.get(id)?.offset)).toEqual([
        0, 48, 116, 224,
    ]);
    expect(places.get(2)).toEqual({
        offset: 116,
        scale: 1,
        height: 100,
        behind: false,
        hidden: false,
    });
    expect(height).toBe(274);
});

test("one that leaves keeps its place and the next one takes it", () => {
    const toasts = [toast(1), toast(2), toast(4, true)];
    const closed = stackToasts({ toasts, heights, open: false });
    expect(closed.places.get(4)).toMatchObject({ offset: 0, height: 40 });
    expect(closed.places.get(2)).toMatchObject({ offset: 0, height: 100 });
    expect(closed.height).toBe(100);

    const open = stackToasts({ toasts, heights, open: true });
    expect(open.places.get(2)?.offset).toBe(0);
    expect(open.places.get(1)?.offset).toBe(108);
});

test("there is a height with no message, one not measured yet, and one that leaves last", () => {
    const none = new Map<number, number>();
    expect(stackToasts({ toasts: [], heights: none, open: true }).height).toBe(
        0,
    );
    expect(
        stackToasts({
            toasts: [toast(1), toast(2)],
            heights: none,
            open: true,
        }).places.get(1)?.height,
    ).toBeUndefined();
    expect(
        stackToasts({ toasts: [toast(1, true)], heights, open: true }).height,
    ).toBe(50);
});
