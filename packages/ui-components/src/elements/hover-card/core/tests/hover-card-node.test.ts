import { expect, test } from "vitest";
import { hoverCardDefinition } from "../hover-card-definition.js";
import fixture from "./hover-card.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(hoverCardDefinition.schema).toEqual(fixture.schema);
});
