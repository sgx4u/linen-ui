import { expect, test } from "vitest";
import { dropdownMenuItemDefinition } from "../dropdown-menu-item-definition.js";
import fixture from "./dropdown-menu-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(dropdownMenuItemDefinition.schema).toEqual(fixture.schema);
});
