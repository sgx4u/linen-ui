import { expect, test } from "vitest";
import { tooltipDefinition } from "../tooltip-definition.js";
import fixture from "./tooltip.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tooltipDefinition.schema).toEqual(fixture.schema);
});
