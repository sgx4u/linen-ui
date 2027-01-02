import { expect, test } from "vitest";
import { stepDefinition } from "../step-definition.js";
import fixture from "./step.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(stepDefinition.schema).toEqual(fixture.schema);
});
