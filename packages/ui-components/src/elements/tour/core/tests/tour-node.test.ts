import { expect, test } from "vitest";
import { tourDefinition } from "../tour-definition.js";
import fixture from "./tour.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tourDefinition.schema).toEqual(fixture.schema);
});
