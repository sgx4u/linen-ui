import { expect, test } from "vitest";
import {
    highlightDefinition,
    highlightRanges,
} from "../highlight-definition.js";
import fixture from "./highlight.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(highlightDefinition.schema).toEqual(fixture.schema);
});

const plain = { wholeWord: false, caseSensitive: false };

test("a query is plain text and matches in any case, unless asked", () => {
    expect(highlightRanges("a.b axb A.B", { ...plain, query: "a.b" })).toEqual([
        [0, 3],
        [8, 11],
    ]);
    expect(
        highlightRanges("a.b A.B", {
            query: "a.b",
            wholeWord: false,
            caseSensitive: true,
        }),
    ).toEqual([[0, 3]]);
    expect(highlightRanges("a b", { ...plain, query: " " })).toEqual([]);
    for (const sign of ".*+?^${}()|[]\\") {
        expect(highlightRanges(`a${sign}b`, { ...plain, query: sign })).toEqual(
            [[1, 2]],
        );
    }
});

test("a whole word is touched by no letter, digit, mark or underscore", () => {
    const options = { query: "cat", wholeWord: true, caseSensitive: false };

    expect(highlightRanges("cat concat cat_1 (cat)", options)).toEqual([
        [0, 3],
        [18, 21],
    ]);
    expect(highlightRanges("été cat", { ...options, query: "t" })).toEqual([]);
    expect(highlightRanges("cat1 1cat cat\u0301", options)).toEqual([]);
});

test("a letter with a combining mark is another letter", () => {
    expect(highlightRanges("e\u0301 e", { ...plain, query: "e" })).toEqual([
        [3, 4],
    ]);
});

test("a match in the middle of a Hindi, Thai, Arabic or Hebrew word takes in the signs after it", () => {
    for (const [words, query, end] of [
        ["हिन्दी", "ह", 2],
        ["हिन्दी", "हिन", 4],
        ["हिन्दी", "हिन्द", 6],
        ["हिन्दी", "हिन्दी", 6],
        ["ที่นี่", "ท", 3],
        ["ที่นี่", "ที", 3],
        ["كتابٌ", "كتاب", 5],
        ["כתבּ", "כתב", 4],
    ] as const) {
        for (const caseSensitive of [false, true]) {
            const options = { query, wholeWord: false, caseSensitive };
            expect(highlightRanges(words, options), query).toEqual([[0, end]]);
        }
    }
    expect(
        highlightRanges("हिन्दी", { ...plain, query: "हिन्द", wholeWord: true }),
    ).toEqual([]);
    // The mark that makes `か` into `が` serves two scripts, as an accent does.
    expect(highlightRanges("か\u3099", { ...plain, query: "か" })).toEqual([]);
});

test("an emoji is marked whole or not at all", () => {
    for (const [words, query, expected] of [
        ["\u{1F44D}\u{1F3FD}", "\u{1F44D}", [[0, 4]]],
        ["\u{1F469}\u200D\u{1F4BB}", "\u{1F469}", [[0, 5]]],
        ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}", "\u{1F469}", []],
        ["\u2764\uFE0F", "\u2764", [[0, 2]]],
    ] as const) {
        for (const wholeWord of [false, true]) {
            const options = { query, wholeWord, caseSensitive: false };
            expect(highlightRanges(words, options), words).toEqual(expected);
        }
    }
    for (const [words, query] of [
        ["\u{1F44D}\u{1F3FD}see", "\u{1F44D}"],
        ["\u{1F469}\u200D\u{1F4BB}x", "\u{1F469}"],
    ] as const) {
        const options = { query, wholeWord: true, caseSensitive: false };
        expect(highlightRanges(words, options), words).toEqual([]);
    }
    // The joiner of a Hindi letter does not make what follows an emoji.
    expect(highlightRanges("क्\u200Dष", { ...plain, query: "ष" })).toEqual([
        [3, 4],
    ]);
});

test("a match before a Greek iota is found, whatever the case", () => {
    const options = { wholeWord: false, caseSensitive: false };

    expect(highlightRanges("και", { ...options, query: "κα" })).toEqual([
        [0, 2],
    ]);
    expect(highlightRanges("ΚΑΙ", { ...options, query: "κα" })).toEqual([
        [0, 2],
    ]);
    expect(highlightRanges("κα\u0301", { ...options, query: "κα" })).toEqual(
        [],
    );
});
