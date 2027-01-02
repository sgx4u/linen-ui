import { expect, test } from "vitest";
import { iconDefinition, iconClassName } from "../icon-definition.js";
import fixture from "./icon.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(iconDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(iconClassName("xs")).toBe("inline-block shrink-0 align-middle size-3");
    expect(iconClassName("sm")).toBe("inline-block shrink-0 align-middle size-4");
    expect(iconClassName("md")).toBe("inline-block shrink-0 align-middle size-5");
    expect(iconClassName("lg")).toBe("inline-block shrink-0 align-middle size-6");
});
