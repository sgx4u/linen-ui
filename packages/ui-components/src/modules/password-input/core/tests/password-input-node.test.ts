import { expect, test } from "vitest";
import {
    passwordInputDefinition,
    passwordInputPartClassName,
    passwordStrengthLooks,
} from "../password-input-definition.js";
import fixture from "./password-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(passwordInputDefinition.schema).toEqual(fixture.schema);
    expect(passwordInputPartClassName("bars")).toContain("grid-cols-4");
    expect(passwordStrengthLooks[4].bars).toBe(4);
});
