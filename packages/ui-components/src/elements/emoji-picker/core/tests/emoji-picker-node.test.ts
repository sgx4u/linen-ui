import { expect, test } from "vitest";
import { cellByKey } from "../emoji-grid.js";
import { emojiListOf } from "../emoji-list.js";
import { emojiPickerDefinition } from "../emoji-picker-definition.js";
import fixture from "./emoji-picker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(emojiPickerDefinition.schema).toEqual(fixture.schema);
});

test("the list is made once, in groups", () => {
    const list = emojiListOf(15);

    expect(emojiListOf(15)).toBe(list);
    expect(list.groups).toHaveLength(9);
    expect(list.byEmoji.get("😀")?.name).toBe("grinning face");
});

test("an emoji whose skin tones are of a later version has none", () => {
    /** Tells which of these have skin tones up to a version. */
    const toned = (version: number) =>
        ["👋", "👯", "🤼‍♂️", "🤝", "👩‍❤️‍👨", "👫"].filter(
            (emoji) =>
                emojiListOf(version).byEmoji.get(emoji)?.hasSkinTones === true,
        );

    expect(toned(17)).toEqual(["👋", "👯", "🤼‍♂️", "🤝", "👩‍❤️‍👨", "👫"]);
    expect(toned(15)).toEqual(["👋", "🤝", "👩‍❤️‍👨", "👫"]);
    expect(toned(13.1)).toEqual(["👋", "👩‍❤️‍👨", "👫"]);
    expect(toned(11)).toEqual(["👋"]);
});

test("the keys move across groups and stop at the ends", () => {
    /** Gives the cell a key moves to from `index`. */
    const from = (index: number, key: string, ctrl = false) =>
        cellByKey({ key, index, ctrl, counts: [10, 3], columns: 8 });

    expect(from(1, "ArrowDown")).toBe(9);
    expect(from(7, "ArrowDown")).toBe(9);
    expect(from(9, "ArrowDown")).toBe(11);
    expect(from(11, "ArrowUp")).toBe(9);
    expect(from(0, "ArrowLeft")).toBe(0);
    expect(from(12, "ArrowRight")).toBe(12);
    expect(from(9, "Home")).toBe(8);
    expect(from(2, "End")).toBe(7);
    expect(from(2, "End", true)).toBe(12);
    expect(from(2, "PageDown")).toBe(12);
    expect(from(2, "a")).toBeUndefined();
    expect(
        cellByKey({ key: "ArrowDown", index: 0, counts: [], columns: 8 }),
    ).toBeUndefined();
});

test("Ctrl with Home goes to the first cell, and the last row keeps Down", () => {
    /** Gives the cell a key moves to from `index`. */
    const from = (index: number, key: string, ctrl = false) =>
        cellByKey({ key, index, ctrl, counts: [10, 3], columns: 8 });

    expect(from(11, "Home", true)).toBe(0);
    expect(from(11, "ArrowDown")).toBe(11);
});

test("from right to left the left arrow goes on", () => {
    const grid = { counts: [10], columns: 8, index: 1, rightToLeft: true };

    expect(cellByKey({ key: "ArrowLeft", ...grid })).toBe(2);
    expect(cellByKey({ key: "ArrowRight", ...grid })).toBe(0);
});
