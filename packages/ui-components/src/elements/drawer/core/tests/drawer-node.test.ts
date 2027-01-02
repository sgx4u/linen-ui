import { expect, test } from "vitest";
import {
    drawerClassName,
    drawerDefinition,
    drawerPartClassName,
} from "../drawer-definition.js";
import fixture from "./drawer.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(drawerDefinition.schema).toEqual(fixture.schema);
});

test("the classes name the side and the Part", () => {
    expect(drawerClassName({ side: "top" })).toContain("top-2");
    expect(drawerPartClassName("footer")).toContain("mt-auto");
});
