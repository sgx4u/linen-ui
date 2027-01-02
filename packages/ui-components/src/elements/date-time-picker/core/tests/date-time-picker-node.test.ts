import { expect, test } from "vitest";
import { dateTimePickerDefinition } from "../date-time-picker-definition.js";
import fixture from "./date-time-picker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dateTimePickerDefinition.schema).toEqual(fixture.schema);
});
