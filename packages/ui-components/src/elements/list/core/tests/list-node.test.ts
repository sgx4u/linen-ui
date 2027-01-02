import { expect, test } from "vitest";
import { listDefinition, listClassName } from "../list-definition.js";
import fixture from "./list.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(listDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(listClassName("ul")).toBe("max-w-full text-foreground list-disc ps-5");
    expect(listClassName("ol")).toBe("max-w-full text-foreground list-decimal ps-10");
});
