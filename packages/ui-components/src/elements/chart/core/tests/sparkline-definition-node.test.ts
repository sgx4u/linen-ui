import { expect, test } from "vitest";
import { sparklineDefinition } from "../sparkline-definition.js";
import fixture from "./sparkline.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(sparklineDefinition.schema).toEqual(fixture.schema);
});
