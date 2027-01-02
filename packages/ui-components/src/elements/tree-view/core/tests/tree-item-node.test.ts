import { expect, test } from "vitest";
import { treeItemDefinition } from "../tree-item-definition.js";
import fixture from "./tree-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(treeItemDefinition.schema).toEqual(fixture.schema);
});
