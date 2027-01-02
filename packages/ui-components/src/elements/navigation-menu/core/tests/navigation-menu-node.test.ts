import { expect, test } from "vitest";
import {
    navigationMenuArrowClassName,
    navigationMenuClassName,
    navigationMenuDefinition,
    navigationMenuPartClassName,
} from "../navigation-menu-definition.js";
import fixture from "./navigation-menu.fixture.json" with { type: "json" };
import { navigationMenuItemDefinition } from "../navigation-menu-item-definition.js";
import itemFixture from "./navigation-menu-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(navigationMenuDefinition.schema).toEqual(fixture.schema);
});

test("the classes follow the orientation and the piece", () => {
    expect(navigationMenuClassName("vertical")).toContain("flex-col");
    expect(navigationMenuArrowClassName("horizontal")).toContain("rotate-180");
    expect(navigationMenuPartClassName("content")).toContain("data-switching:transition-none");
});

test("the generated schema of the navigation menu item matches its Definition", () => {
    expect(navigationMenuItemDefinition.schema).toEqual(itemFixture.schema);
});
