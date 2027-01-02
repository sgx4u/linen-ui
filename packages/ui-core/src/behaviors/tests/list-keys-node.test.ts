import { expect, test } from "vitest";
import { createTypeahead, indexOfKey } from "../list-keys.js";

test.each([
    [{ key: "ArrowDown", current: 0 }, 1],
    [{ key: "ArrowDown", current: 2 }, 0],
    [{ key: "ArrowUp", current: 0 }, 2],
    [{ key: "ArrowUp", current: -1 }, 2],
    [{ key: "ArrowDown", current: -1 }, 0],
    [{ key: "ArrowDown", current: 2, loop: false }, 2],
    [{ key: "ArrowUp", current: 0, loop: false }, 0],
    [{ key: "Home", current: 2 }, 0],
    [{ key: "End", current: 0 }, 2],
    [{ key: "ArrowRight", current: 0 }, undefined],
    [{ key: "Enter", current: 0 }, undefined],
    [{ key: "ArrowDown", current: 0, count: 0 }, undefined],
    [{ key: "ArrowRight", current: 0, orientation: "horizontal" }, 1],
    [{ key: "ArrowLeft", current: 0, orientation: "horizontal" }, 2],
    [{ key: "ArrowDown", current: 0, orientation: "horizontal" }, undefined],
    [
        {
            key: "ArrowRight",
            current: 0,
            orientation: "horizontal",
            rightToLeft: true,
        },
        2,
    ],
    [
        {
            key: "ArrowLeft",
            current: 0,
            orientation: "horizontal",
            rightToLeft: true,
        },
        1,
    ],
    [{ key: "ArrowDown", current: 0, orientation: "both" }, 1],
    [{ key: "ArrowRight", current: 0, orientation: "both" }, 1],
] as const)("%o goes to %s", (input, index) => {
    expect(indexOfKey({ count: 3, ...input })).toBe(index);
});

const labels = ["Copy", "Cut", " Paste", "Paste special"];

/** A reader, and a way to press a key at a time on it. */
function typing() {
    const read = createTypeahead();
    return (
        key: string,
        timeStamp: number,
        current = -1,
        held: { altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean } = {},
    ) =>
        read({
            event: {
                altKey: false,
                ctrlKey: false,
                metaKey: false,
                ...held,
                key,
                timeStamp,
            },
            labels,
            current,
        });
}

test("letters typed close together are one word, and a pause starts a new one", () => {
    const press = typing();

    expect(press("C", 0)).toBe(0);
    expect(press("u", 100, 0)).toBe(1);
    // Half a second is still the same word; more is not.
    expect(press("t", 600, 1)).toBe(1);
    expect(press("p", 1101, 1)).toBe(2);
});

test("the same letter goes on to the next item that starts with it, and round", () => {
    const press = typing();

    expect(press("p", 0)).toBe(2);
    expect(press("p", 100, 2)).toBe(3);
    expect(press("p", 200, 3)).toBe(2);
});

test("a space counts only inside a word, and a key held with another does nothing", () => {
    const press = typing();

    expect(press(" ", 0)).toBeUndefined();
    for (const [at, key] of [..."paste"].entries()) press(key, 100 + at, 2);
    expect(press(" ", 110, 2)).toBe(3);
    expect(press("Shift", 120, 3)).toBeUndefined();
    expect(press("s", 130, 3, { ctrlKey: true })).toBeUndefined();
    expect(press("s", 140, 3, { altKey: true })).toBeUndefined();
    expect(press("s", 150, 3, { metaKey: true })).toBeUndefined();
    expect(press("s", 160, 3)).toBe(3);
});

test("letters that fit no item, or an empty list, give nothing", () => {
    expect(typing()("z", 0)).toBeUndefined();
    expect(
        createTypeahead()({
            event: {
                key: "a",
                altKey: false,
                ctrlKey: false,
                metaKey: false,
                timeStamp: 0,
            },
            labels: [],
            current: -1,
        }),
    ).toBeUndefined();
});
