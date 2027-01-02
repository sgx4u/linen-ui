import { expect, test } from "vitest";
import { typesetDefinition } from "../typeset-definition.js";
import fixture from "./typeset.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(typesetDefinition.schema).toEqual(fixture.schema);
});
