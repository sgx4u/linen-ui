import { expect, test } from "vitest";
import { calendarDefinition } from "../calendar-definition.js";
import fixture from "./calendar.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(calendarDefinition.schema).toEqual(fixture.schema);
});
