import { expect, test } from "vitest";
import { clickAwayListenerDefinition } from "../click-away-listener-definition.js";
import fixture from "./click-away-listener.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(clickAwayListenerDefinition.schema).toEqual(fixture.schema);
});
