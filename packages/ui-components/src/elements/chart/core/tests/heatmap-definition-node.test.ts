import { expect, test } from "vitest";
import { heatmapDefinition } from "../heatmap-definition.js";
import fixture from "./heatmap.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(heatmapDefinition.schema).toEqual(fixture.schema);
});
