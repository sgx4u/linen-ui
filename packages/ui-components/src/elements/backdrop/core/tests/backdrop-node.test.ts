import { expect, test } from "vitest";
import {
    backdropDefinition,
    backdropClassName,
} from "../backdrop-definition.js";
import fixture from "./backdrop.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(backdropDefinition.schema).toEqual(fixture.schema);
});

test.each([
    ["dark", "bg-overlay"],
    ["light", "bg-glass"],
    ["transparent", "bg-transparent"],
] as const)("a %s one has its color, and blurs the page", (variant, color) => {
    const looks = backdropClassName({ variant }).split(" ");

    expect(looks.at(-1)).toBe(color);
    expect(looks).toContain("backdrop-blur-sm");
});
