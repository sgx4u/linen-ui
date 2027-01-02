import { expect, test } from "vitest";
import { autoCompleteDefinition } from "../auto-complete-definition.js";
import fixture from "./auto-complete.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(autoCompleteDefinition.schema).toEqual(fixture.schema);
});
