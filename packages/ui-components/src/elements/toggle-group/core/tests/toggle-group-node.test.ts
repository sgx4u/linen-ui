import { expect, test } from "vitest";
import { toggleGroupDefinition } from "../toggle-group-definition.js";
import fixture from "./toggle-group.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(toggleGroupDefinition.schema).toEqual(fixture.schema);
});
