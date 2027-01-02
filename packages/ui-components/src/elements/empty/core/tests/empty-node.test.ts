import { expect, test } from "vitest";
import { emptyClassName, emptyDefinition } from "../empty-definition.js";
import fixture from "./empty.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(emptyDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(emptyClassName()).toBe("flex max-w-full flex-col items-center gap-3 text-center wrap-anywhere text-foreground");
});
