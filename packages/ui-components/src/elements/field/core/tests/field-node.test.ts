import { expect, test } from "vitest";
import { fieldDefinition } from "../field-definition.js";
import fixture from "./field.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(fieldDefinition.schema).toEqual(fixture.schema);
});
