import { expect, test } from "vitest";
import {
    searchExpandButtonClassName,
    searchExpandClassName,
    searchExpandDefinition,
} from "../search-expand-definition.js";
import fixture from "./search-expand.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(searchExpandDefinition.schema).toEqual(fixture.schema);
});

test("it is as wide as its icon until it opens", () => {
    expect(searchExpandClassName("lg").split(" ")).toEqual(
        expect.arrayContaining(["w-12", "data-[state=open]:w-64"]),
    );
    expect(searchExpandButtonClassName("lg")).toContain("size-11");
});
