import { expect, test } from "vitest";
import { labelDefinition, labelClassName } from "../label-definition.js";
import fixture from "./label.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(labelDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(labelClassName({ size: "md", color: "default" })).toBe("font-medium wrap-anywhere text-foreground in-[td,th]:wrap-break-word text-sm");
});
