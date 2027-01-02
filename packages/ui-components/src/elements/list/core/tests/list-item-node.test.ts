import { expect, test } from "vitest";
import {
    listItemDefinition,
    listItemClassName,
} from "../list-item-definition.js";
import fixture from "./list-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(listItemDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(listItemClassName("default")).toBe("text-base wrap-break-word");
});
