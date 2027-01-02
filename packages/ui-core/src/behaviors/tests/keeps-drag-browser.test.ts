import { expect, test } from "vitest";
import { keepsDrag } from "../keeps-drag.js";

test.each([
    ["a field", "<input data-target>", true],
    ["a long field", "<textarea data-target></textarea>", true],
    ["a list to choose from", "<select data-target></select>", true],
    [
        "words that are edited",
        "<p contenteditable><b data-target>a</b></p>",
        true,
    ],
    [
        "words that are not edited",
        '<p contenteditable="false"><b data-target>a</b></p>',
        false,
    ],
    ["a slider", '<div role="slider"><i data-target></i></div>', true],
    [
        "a part that says so",
        '<div data-swipe="off"><i data-target></i></div>',
        true,
    ],
    ["a button", "<button data-target></button>", false],
    ["words", "<p data-target>a</p>", false],
])("a drag on %s: %s", (_, html, kept) => {
    const box = document.createElement("div");
    box.innerHTML = html;

    expect(keepsDrag(box.querySelector("[data-target]") as Element)).toBe(kept);
});
