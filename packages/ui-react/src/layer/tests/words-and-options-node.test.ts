import { expect, test } from "vitest";
import { optionsOf } from "../options-of.js";
import { wordsOr } from "../words-or.js";

test("an option that is only words is its own value, and any other is kept", () => {
    const pro = { value: "pro", label: "Pro", disabled: true };

    expect(optionsOf(["Free", pro])).toEqual([
        { value: "Free", label: "Free" },
        pro,
    ]);
});

test.each([
    ["Menu", "Menu"],
    [" ", "Open"],
    ["", "Open"],
    [undefined, "Open"],
])("the words %j show as %j", (words, shown) => {
    expect(wordsOr(words, "Open")).toBe(shown);
});
