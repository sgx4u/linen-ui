import { expect, test } from "vitest";
import { codeDiffDefinition } from "../code-diff-definition.js";
import fixture from "./code-diff.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(codeDiffDefinition.schema).toEqual(fixture.schema);
});
