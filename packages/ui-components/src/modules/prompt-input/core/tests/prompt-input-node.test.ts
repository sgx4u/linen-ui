import { expect, test } from "vitest";
import {
    promptInputClassName,
    promptInputDefinition,
    promptInputPartClassName,
} from "../prompt-input-definition.js";
import fixture from "./prompt-input.fixture.json" with { type: "json" };

test("the group dims only when all of it is disabled", () => {
    expect(promptInputClassName()).toBe("w-full");
    expect(promptInputPartClassName("group")).toContain("has-[>:is(input,textarea):disabled]:opacity-100");
    expect(promptInputDefinition.schema).toEqual(fixture.schema);
});
