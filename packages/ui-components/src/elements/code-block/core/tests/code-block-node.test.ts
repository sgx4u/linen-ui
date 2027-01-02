import { expect, test } from "vitest";
import {
    codeBlockClassName,
    codeBlockDefinition,
    isLineMarked,
} from "../code-block-definition.js";
import fixture from "./code-block.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(codeBlockDefinition.schema).toEqual(fixture.schema);
});

test("only a block that is not expanded has a most height", () => {
    expect(codeBlockClassName(false).split(" ")).toContain("max-h-96");
    expect(codeBlockClassName(true).split(" ")).not.toContain("max-h-96");
});

test.each([
    ["2", [2]],
    ["2, 4-6", [2, 4, 5, 6]],
    ["", []],
    ["first", []],
])("%j marks the lines %j", (markedLines, lines) => {
    expect(
        [1, 2, 3, 4, 5, 6, 7].filter((line) => isLineMarked(markedLines, line)),
    ).toEqual(lines);
});
