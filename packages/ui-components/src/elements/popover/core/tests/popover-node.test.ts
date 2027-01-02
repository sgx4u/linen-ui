import { expect, test } from "vitest";
import { popoverDefinition } from "../popover-definition.js";
import fixture from "./popover.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(popoverDefinition.schema).toEqual(fixture.schema);
});
