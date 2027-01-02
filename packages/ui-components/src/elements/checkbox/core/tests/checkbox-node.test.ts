import { expect, test } from "vitest";
import { checkboxDefinition } from "../checkbox-definition.js";
import fixture from "./checkbox.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(checkboxDefinition.schema).toEqual(fixture.schema);
});
