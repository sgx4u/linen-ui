import { expect, test } from "vitest";
import {
    indicatorsDefinition,
    indicatorsClassName,
} from "../indicators-definition.js";
import fixture from "./indicators.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(indicatorsDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(indicatorsClassName()).toBe("text-danger-dark");
});
