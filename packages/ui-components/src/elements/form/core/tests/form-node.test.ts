import { expect, test } from "vitest";
import { formDefinition } from "../form-definition.js";
import fixture from "./form.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(formDefinition.schema).toEqual(fixture.schema);
});
