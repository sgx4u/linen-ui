import { expect, test } from "vitest";
import { contextMenuDefinition } from "../context-menu-definition.js";
import fixture from "./context-menu.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(contextMenuDefinition.schema).toEqual(fixture.schema);
});
