import { expect, test } from "vitest";
import { smoothScrollDefinition } from "../smooth-scroll-definition.js";
import fixture from "./smooth-scroll.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(smoothScrollDefinition.schema).toEqual(fixture.schema);
});
