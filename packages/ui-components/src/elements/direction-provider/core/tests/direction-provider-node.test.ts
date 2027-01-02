import { expect, test } from "vitest";
import { directionProviderDefinition } from "../direction-provider-definition.js";
import fixture from "./direction-provider.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(directionProviderDefinition.schema).toEqual(fixture.schema);
});
