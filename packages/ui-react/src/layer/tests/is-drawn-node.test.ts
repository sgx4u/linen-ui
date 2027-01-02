import { expect, test } from "vitest";
import { isDrawn } from "../is-drawn.js";

test.each([
    [undefined, false],
    [null, false],
    [false, false],
    [true, false],
    [0, true],
    ["", false],
    ["Save", true],
    [[], false],
    [[false, null, undefined, true, ""], false],
    [[[], [false, [null]]], false],
    [[0], true],
    [[false, [null, "Save"]], true],
])("%o draws something: %s", (node, drawn) => {
    expect(isDrawn(node)).toBe(drawn);
});
