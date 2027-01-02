import { expect, test } from "vitest";
import {
    marqueeClassName,
    marqueeDefinition,
    marqueeTrackClassName,
} from "../marquee-definition.js";
import fixture from "./marquee.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(marqueeDefinition.schema).toEqual(fixture.schema);
});

test("the fade follows the orientation, and can be left out", () => {
    const look = { orientation: "vertical", gap: "xl" } as const;

    expect(marqueeClassName({ ...look, fade: true })).toContain("mask-y-");
    expect(marqueeClassName({ ...look, fade: false })).not.toContain("mask-");
    expect(marqueeTrackClassName("vertical")).toContain("flex-col");
    expect(marqueeTrackClassName("horizontal")).not.toContain("flex-col");
});
