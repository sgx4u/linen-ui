import { expect, test } from "vitest";
import { alertDefinition } from "../alert-definition.js";
import fixture from "./alert.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(alertDefinition.schema).toEqual(fixture.schema);
});
