import { expect, test } from "vitest";
import {
    buttonGroupDefinition,
    buttonGroupClassName,
} from "../button-group-definition.js";
import {
    buttonGroupSeparatorClassName,
    buttonGroupSeparatorDefinition,
} from "../button-group-separator-definition.js";
import fixture from "./button-group.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(buttonGroupDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(buttonGroupClassName("row").split(" ")).toContain("flex-row");
    expect(buttonGroupClassName("column").split(" ")).toContain("flex-col");
});

test("a separator takes no Props, and is as wide as it is high", () => {
    expect(buttonGroupSeparatorDefinition.schema["properties"]).toEqual({});
    expect(buttonGroupSeparatorClassName().split(" ")).toContain("size-2");
});
