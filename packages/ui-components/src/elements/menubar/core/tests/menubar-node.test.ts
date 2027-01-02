import { expect, test } from "vitest";
import {
    menubarClassName,
    menubarDefinition,
    menubarTriggerClassName,
} from "../menubar-definition.js";
import fixture from "./menubar.fixture.json" with { type: "json" };
import { menubarMenuDefinition } from "../menubar-menu-definition.js";
import itemFixture from "./menubar-menu.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(menubarDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(menubarClassName()).toContain("bg-background");
    expect(menubarTriggerClassName()).toContain("aria-expanded:bg-muted-accent");
});

test("the generated schema of the menubar menu matches its Definition", () => {
    expect(menubarMenuDefinition.schema).toEqual(itemFixture.schema);
});
