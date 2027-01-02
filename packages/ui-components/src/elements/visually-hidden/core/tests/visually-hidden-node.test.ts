import { expect, test } from "vitest";
import {
    visuallyHiddenDefinition,
    visuallyHiddenClassName,
} from "../visually-hidden-definition.js";
import fixture from "./visually-hidden.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(visuallyHiddenDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(visuallyHiddenClassName()).toBe("sr-only focus-within:not-sr-only");
});
