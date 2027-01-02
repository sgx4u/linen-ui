import { expect, test } from "vitest";
import { colorPickerDefinition } from "../color-picker-definition.js";
import fixture from "./color-picker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(colorPickerDefinition.schema).toEqual(fixture.schema);
});
