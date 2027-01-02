import { expect, test } from "vitest";
import { fileTreeDefinition } from "../file-tree-definition.js";
import fixture from "./file-tree.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(fileTreeDefinition.schema).toEqual(fixture.schema);
});
