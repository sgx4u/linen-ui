import { expect, test } from "vitest";
import { stepperDefinition } from "../stepper-definition.js";
import fixture from "./stepper.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(stepperDefinition.schema).toEqual(fixture.schema);
});
