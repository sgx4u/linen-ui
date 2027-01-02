import { expect, test } from "vitest";
import {
    canWrapInside,
    directionOf,
    splitText,
    textAnimateDefinition,
} from "../text-animate-definition.js";
import fixture from "./text-animate.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(textAnimateDefinition.schema).toEqual(fixture.schema);
});

test("a text is cut into its words, or into its letters", () => {
    expect(splitText({ text: "Hi all", by: "word" })).toEqual([
        ["Hi"],
        [" "],
        ["all"],
    ]);
    expect(splitText({ text: "a 👩‍💻", by: "character" })).toEqual([
        ["a"],
        [" "],
        ["👩‍💻"],
    ]);
});

test("a word whose letters join stays whole", () => {
    expect(splitText({ text: "مرحبا a1", by: "character" })).toEqual([
        ["مرحبا"],
        [" "],
        ["a", "1"],
    ]);
});

test.each([
    ["用你的主题", true],
    ["テーマ", true],
    ["สวัสดี", true],
    ["Hello", false],
    ["안녕", false],
])("whether a line can end inside %s is %s", (word, can) => {
    expect(canWrapInside(word)).toBe(can);
});

test("a word that reads both ways stays whole", () => {
    expect(splitText({ text: "ב-2026 הAPI שלום", by: "character" })).toEqual([
        ["ב-2026"],
        [" "],
        ["הAPI"],
        [" "],
        ["ש", "ל", "ו", "ם"],
    ]);
});

test.each([
    ["(Next) שלום", "ltr"],
    ["2026 שלום", "rtl"],
    ["مرحبا", "rtl"],
    ["\u{1e922}\u{1e923}", "rtl"],
    ["50%", "ltr"],
    ["٥٠", "ltr"],
    ["...", undefined],
])("%s reads %s", (text, direction) => {
    expect(directionOf(text)).toBe(direction);
});
