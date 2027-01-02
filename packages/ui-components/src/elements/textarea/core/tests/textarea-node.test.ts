import { expect, test } from "vitest";
import { textareaDefinition } from "../textarea-definition.js";
import fixture from "./textarea.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(textareaDefinition.schema).toEqual(fixture.schema);
});
