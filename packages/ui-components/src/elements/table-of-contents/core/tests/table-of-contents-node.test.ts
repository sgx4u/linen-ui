import { expect, test } from "vitest";
import { currentPartIndex } from "../current-part.js";
import {
    tableOfContentsClassName,
    tableOfContentsDefinition,
} from "../table-of-contents-definition.js";
import fixture from "./table-of-contents.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tableOfContentsDefinition.schema).toEqual(fixture.schema);
    expect(tableOfContentsClassName()).toContain("w-full");
});

test.each([
    { name: "before the first", tops: [50, 300], atEnd: false, index: 0 },
    { name: "in the middle", tops: [-200, 10, 300], atEnd: false, index: 1 },
    { name: "past the last", tops: [-300, -10], atEnd: false, index: 1 },
    { name: "at the end", tops: [-20, 100, 200], atEnd: true, index: 2 },
    { name: "without parts", tops: [], atEnd: false, index: -1 },
])("$name", ({ tops, atEnd, index }) => {
    expect(currentPartIndex({ tops, line: 16, atEnd })).toBe(index);
});
