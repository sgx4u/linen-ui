import { expect, test } from "vitest";
import { portalDefinition } from "../portal-definition.js";
import fixture from "./portal.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(portalDefinition.schema).toEqual(fixture.schema);
});
