import { expect, test } from "vitest";
import {
    collapsibleDefinition,
    collapsibleTriggerClassName,
} from "../collapsible-definition.js";
import fixture from "./collapsible.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(collapsibleDefinition.schema).toEqual(fixture.schema);
});

test("a trigger looks disabled by the native attribute and by the ARIA one", () => {
    const classes = collapsibleTriggerClassName("ghost").split(" ");

    for (const state of ["disabled", "aria-disabled"]) {
        expect(classes).toContain(`${state}:opacity-50`);
        expect(classes).toContain(`${state}:pointer-events-none`);
    }
});
