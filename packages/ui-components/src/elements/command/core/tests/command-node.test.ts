import { expect, test } from "vitest";
import { commandDefinition } from "../command-definition.js";
import fixture from "./command.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(commandDefinition.schema).toEqual(fixture.schema);
});
