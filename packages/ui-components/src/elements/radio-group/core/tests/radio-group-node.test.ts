import { expect, test } from "vitest";
import {
    radioCardClassName,
    radioGroupDefinition,
} from "../radio-group-definition.js";
import fixture from "./radio-group.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(radioGroupDefinition.schema).toEqual(fixture.schema);
});

test("the words of a small card are as large as those of a small control", () => {
    expect(radioCardClassName("sm", "none").split(" ")).toContain("text-sm");
});

test("a chosen card with no state has the border and the fill of what is chosen", () => {
    const classes = radioCardClassName("md", "none").split(" ");

    expect(classes).toContain("has-[>[type=radio]:checked]:border-primary");
    expect(classes).toContain("has-[>[type=radio]:checked]:bg-muted-accent");
});

test("a chosen card with a state has a fill in its color, and no border", () => {
    for (const state of ["success", "warn", "danger"] as const) {
        const classes = radioCardClassName("md", state);
        expect(classes).toContain(
            `has-[>[type=radio]:checked]:bg-${state}-light`,
        );
        expect(classes).toContain("has-[>[type=radio]:checked]:border-transparent");
    }
});
