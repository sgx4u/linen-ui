import { expect, test } from "vitest";
import { calendarHeatmapDefinition } from "../calendar-heatmap-definition.js";
import fixture from "./calendar-heatmap.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(calendarHeatmapDefinition.schema).toEqual(fixture.schema);
});
