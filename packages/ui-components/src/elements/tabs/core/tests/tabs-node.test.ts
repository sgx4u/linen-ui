import { expect, test } from "vitest";
import { tabsDefinition } from "../tabs-definition.js";
import fixture from "./tabs.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(tabsDefinition.schema).toEqual(fixture.schema);
});
