import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import type { HighlightVariantType } from "../../core/highlight-definition.js";
import { Highlight } from "../highlight.js";

test("each match is a mark, and the rest is as it was", () => {
    const html = renderWithoutSlots(
        createElement(Highlight, { text: "a cat, a Cat", query: "cat" }),
    );
    expect(html.replaceAll(/ class="[^"]*"/g, "")).toBe("<span>a <mark>cat</mark>, a <mark>Cat</mark></span>");
    expect(
        renderWithoutSlots(
            createElement(Highlight, { text: "a cat", query: "" }),
        ),
    ).toBe("<span>a cat</span>");
});

test("a match can be held to whole words and to the same case", () => {
    /** The marked words of "Cat cat cats" for `cat`. */
    const marked = (options: { wholeWord?: true; caseSensitive?: true }) =>
        renderWithoutSlots(
            createElement(Highlight, {
                text: "Cat cat cats",
                query: "cat",
                ...options,
            }),
        ).match(/(?<=>)[^<]+(?=<\/mark>)/g);

    expect(marked({})).toEqual(["Cat", "cat", "cat"]);
    expect(marked({ wholeWord: true })).toEqual(["Cat", "cat"]);
    expect(marked({ caseSensitive: true })).toEqual(["cat", "cat"]);
});

test("each variant but `mark` takes the wash of a mark away", () => {
    /** The classes of a match. */
    const classesOf = (variant?: HighlightVariantType): string[] =>
        (
            /<mark[^>]* class="([^"]*)"/.exec(
                renderWithoutSlots(
                    createElement(Highlight, {
                        text: "a cat",
                        query: "cat",
                        ...(variant && { variant }),
                    }),
                ),
            )?.[1] ?? ""
        ).split(" ");
    const wash = "bg-tone-6-light";

    expect(classesOf()).toContain(wash);
    expect(classesOf("mark")).toEqual(classesOf());
    for (const [variant, own] of [
        ["soft", "bg-muted-light"],
        ["outline", "border-primary"],
        ["underline", "decoration-primary"],
        ["marker", "from-warn-light"],
    ] as const) {
        expect(classesOf(variant), variant).toContain(own);
        expect(classesOf(variant), variant).not.toContain(wash);
    }
});
