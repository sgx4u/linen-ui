import { expect, test } from "vitest";
import { dataTableDefinition } from "../data-table-definition.js";
import fixture from "./data-table.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dataTableDefinition.schema).toEqual(fixture.schema);
});
