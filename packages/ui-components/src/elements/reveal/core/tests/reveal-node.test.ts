import { expect, test } from "vitest";
import { revealDefinition } from "../reveal-definition.js";
import fixture from "./reveal.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(revealDefinition.schema).toEqual(fixture.schema);
});
