import { expect, test } from "vitest";
import { focusTrapDefinition } from "../focus-trap-definition.js";
import fixture from "./focus-trap.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(focusTrapDefinition.schema).toEqual(fixture.schema);
});
