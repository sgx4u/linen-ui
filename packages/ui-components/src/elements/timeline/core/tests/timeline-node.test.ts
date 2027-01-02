import { expect, test } from "vitest";
import {
    timelineClassName,
    timelineDefinition,
} from "../timeline-definition.js";
import fixture from "./timeline.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(timelineDefinition.schema).toEqual(fixture.schema);
});

test("the orientation gives the direction, and the size that of the markers", () => {
    const column = timelineClassName({ orientation: "vertical", size: "xs" });
    const row = timelineClassName({ orientation: "horizontal", size: "xl" });

    expect(column).toContain("flex-col");
    expect(column).toContain("[--marker:1rem]");
    expect(row).toContain("grid-flow-col");
    expect(row).toContain("[--marker:2rem]");
});
