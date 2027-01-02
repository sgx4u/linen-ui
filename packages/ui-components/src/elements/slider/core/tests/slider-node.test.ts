import { expect, test } from "vitest";
import { sliderDefinition } from "../slider-definition.js";
import fixture from "./slider.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(sliderDefinition.schema).toEqual(fixture.schema);
});
