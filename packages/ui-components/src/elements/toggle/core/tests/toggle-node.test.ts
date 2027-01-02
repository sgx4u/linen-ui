import { expect, test } from "vitest";
import { toggleClassName, toggleDefinition } from "../toggle-definition.js";
import fixture from "./toggle.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(toggleDefinition.schema).toEqual(fixture.schema);
});

test("an outline Toggle keeps its border", () => {
    const outline = toggleClassName({
        variant: "outline",
        size: "md",
    }).split(" ");

    expect(outline).toContain("border");
    expect(outline).not.toContain("border-0");
});
