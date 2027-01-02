import { expect, test } from "vitest";
import { numberTickerDefinition } from "../number-ticker-definition.js";
import fixture from "./number-ticker.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(numberTickerDefinition.schema).toEqual(fixture.schema);
});
