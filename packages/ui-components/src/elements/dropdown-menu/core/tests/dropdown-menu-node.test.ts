import { expect, test } from "vitest";
import { dropdownMenuDefinition } from "../dropdown-menu-definition.js";
import fixture from "./dropdown-menu.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dropdownMenuDefinition.schema).toEqual(fixture.schema);
});
