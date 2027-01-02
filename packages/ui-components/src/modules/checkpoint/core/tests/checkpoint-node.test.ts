import { expect, test } from "vitest";
import { checkpointDefinition } from "../checkpoint-definition.js";
import fixture from "./checkpoint.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(checkpointDefinition.schema).toEqual(fixture.schema);
});
