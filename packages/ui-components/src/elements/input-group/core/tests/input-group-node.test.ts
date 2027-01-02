import { expect, test } from "vitest";
import { inputGroupDefinition } from "../input-group-definition.js";
import fixture from "./input-group.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(inputGroupDefinition.schema).toEqual(fixture.schema);
});
