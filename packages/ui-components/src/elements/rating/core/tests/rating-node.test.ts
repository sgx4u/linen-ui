import { expect, test } from "vitest";
import { ratingDefinition } from "../rating-definition.js";
import fixture from "./rating.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(ratingDefinition.schema).toEqual(fixture.schema);
});
