import { expect, test } from "vitest";
import { toolbarClassName, toolbarDefinition } from "../toolbar-definition.js";
import fixture from "./toolbar.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(toolbarDefinition.schema).toEqual(fixture.schema);
});

test("a toolbar scrolls its own way, or wraps", () => {
    const input = { variant: "outline", size: "md" } as const;

    expect(
        toolbarClassName({ ...input, orientation: "horizontal", wrap: false }),
    ).toContain("overflow-x-auto");
    expect(
        toolbarClassName({ ...input, orientation: "vertical", wrap: false }),
    ).toContain("overflow-y-auto");
    expect(
        toolbarClassName({ ...input, orientation: "horizontal", wrap: true }),
    ).toContain("flex-wrap");
});
