import { expect, test } from "vitest";
import { switchClassName, switchDefinition } from "../switch-definition.js";
import fixture from "./switch.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(switchDefinition.schema).toEqual(fixture.schema);
});

test("a state gives the track its color, and no ring", () => {
    for (const state of ["success", "warn", "danger"] as const) {
        const classes = switchClassName({
            variant: "plain",
            size: "md",
            state,
        });
        expect(classes).toContain(`bg-muted-dark checked:bg-${state}`);
        expect(classes).not.toContain(`outline-${state}`);
    }
});
