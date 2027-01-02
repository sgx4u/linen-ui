import { expect, test } from "vitest";
import { selectDefinition } from "../select-definition.js";
import fixture from "./select.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(selectDefinition.schema).toEqual(fixture.schema);
});
