import { expect, test } from "vitest";
import { dualListboxDefinition } from "../dual-listbox-definition.js";
import fixture from "./dual-listbox.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dualListboxDefinition.schema).toEqual(fixture.schema);
});
