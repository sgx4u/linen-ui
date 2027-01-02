import { expect, test } from "vitest";
import { gridDefinition, gridClassName } from "../grid-definition.js";
import fixture from "./grid.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(gridDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(gridClassName({ columns: "1", gap: "md" })).toBe("grid grid-cols-1 gap-4");
    expect(gridClassName({ columns: "2", gap: "md" })).toBe("grid grid-cols-1 mobile:grid-cols-2 gap-4");
    expect(gridClassName({ columns: "3", gap: "md" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-4");
    expect(gridClassName({ columns: "4", gap: "md" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-4 gap-4");
    expect(gridClassName({ columns: "3", gap: "xs" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-1");
    expect(gridClassName({ columns: "3", gap: "xl" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-8");
    expect(gridClassName({ columns: "3", gap: "sm" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-2");
    expect(gridClassName({ columns: "3", gap: "lg" })).toBe("grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-6");
});
