import { expect, test } from "vitest";
import { toastDefinition } from "../toast-definition.js";
import fixture from "./toast.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(toastDefinition.schema).toEqual(fixture.schema);
});
