import { expect, test } from "vitest";
import {
    actionBarClassName,
    actionBarDefinition,
} from "../action-bar-definition.js";
import fixture from "./action-bar.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(actionBarDefinition.schema).toEqual(fixture.schema);
});

test("each side keeps out of the safe area", () => {
    expect(actionBarClassName("bottom")).toContain("safe-area-inset-bottom");
    expect(actionBarClassName("top")).toContain("safe-area-inset-top");
});
