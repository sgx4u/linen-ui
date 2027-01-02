import { expect, test } from "vitest";
import {
    compareSliderBeforeClassName,
    compareSliderClassName,
    compareSliderDefinition,
    compareSliderHandleClassName,
} from "../compare-slider-definition.js";
import fixture from "./compare-slider.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(compareSliderDefinition.schema).toEqual(fixture.schema);
});

test("the classes follow the orientation", () => {
    expect(compareSliderClassName("horizontal")).toContain("touch-pan-y");
    expect(compareSliderClassName("vertical")).toContain("touch-none");
    expect(compareSliderBeforeClassName("vertical")).not.toContain("rtl:");
    expect(compareSliderHandleClassName("vertical").line).toContain("top-(--value)");
});
