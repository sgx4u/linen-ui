import { expect, test } from "vitest";
import { slotDefinition } from "../slot-definition.js";
import fixture from "./slot.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(slotDefinition.schema).toEqual(fixture.schema);
});
