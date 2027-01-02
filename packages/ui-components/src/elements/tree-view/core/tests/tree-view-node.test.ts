import { expect, test } from "vitest";
import { treeViewDefinition } from "../tree-view-definition.js";
import fixture from "./tree-view.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(treeViewDefinition.schema).toEqual(fixture.schema);
});
