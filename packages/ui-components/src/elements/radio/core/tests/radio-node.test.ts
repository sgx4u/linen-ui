import { expect, test } from "vitest";
import { radioClassName, radioDefinition } from "../radio-definition.js";
import fixture from "./radio.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(radioDefinition.schema).toEqual(fixture.schema);
});

test("a state gives the border and the dot its color, and no ring", () => {
    for (const state of ["success", "warn", "danger"] as const) {
        const classes = radioClassName({ size: "md", state }).split(" ");

        expect(classes).toContain(`border-${state}`);
        expect(classes).toContain(`before:bg-${state}`);
        expect(classes).not.toContain("checked:border-primary");
        expect(classes.some((name) => name.startsWith("outline-"))).toBe(false);
    }
});
