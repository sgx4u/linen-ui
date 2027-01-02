import { expect, test } from "vitest";
import { timePickerDefinition } from "../time-picker-definition.js";
import fixture from "./time-picker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(timePickerDefinition.schema).toEqual(fixture.schema);
});
