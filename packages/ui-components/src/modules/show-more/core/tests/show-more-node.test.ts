import { expect, test } from "vitest";
import {
    showMoreClassName,
    showMoreDefinition,
} from "../show-more-definition.js";
import fixture from "./show-more.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(showMoreDefinition.schema).toEqual(fixture.schema);
    expect(showMoreClassName()).toContain("flex-col");
});
