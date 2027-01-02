import { expect, test } from "vitest";
import { inputDefinition } from "../input-definition.js";
import fixture from "./input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(inputDefinition.schema).toEqual(fixture.schema);
});
