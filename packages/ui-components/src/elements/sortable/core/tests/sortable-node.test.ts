import { expect, test } from "vitest";
import {
    sortableClassName,
    sortableDefinition,
} from "../sortable-definition.js";
import { listOf, moveSortableItem } from "../sortable-order.js";
import fixture from "./sortable.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(sortableDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helper lays the items out", () => {
    expect(sortableClassName({ orientation: "grid", gap: "lg" })).toContain("grid-cols-");
    expect(sortableClassName({ orientation: "vertical", gap: "xs" })).toContain("flex-col gap-1");
});

const none: ReadonlySet<string> = new Set();

test("an item moves within its list", () => {
    const values = { a: ["1", "2", "3"] };

    expect(
        moveSortableItem({
            values,
            value: "1",
            list: "a",
            index: 2,
            fixed: none,
        }),
    ).toEqual({ a: ["2", "3", "1"] });
    // Past an end is the end, and the same place changes nothing.
    expect(
        moveSortableItem({
            values,
            value: "1",
            list: "a",
            index: 9,
            fixed: none,
        }),
    ).toEqual({ a: ["2", "3", "1"] });
    expect(
        moveSortableItem({
            values,
            value: "1",
            list: "a",
            index: -1,
            fixed: none,
        }),
    ).toBe(values);
});

test("an item moves to another list, an empty one too", () => {
    expect(
        moveSortableItem({
            values: { a: ["1", "2"], b: [] },
            value: "2",
            list: "b",
            index: 5,
            fixed: none,
        }),
    ).toEqual({ a: ["1"], b: ["2"] });
});

test("fixed items keep their place", () => {
    const fixed = new Set(["home", "end"]);

    expect(
        moveSortableItem({
            values: { a: ["home", "1", "2", "end"] },
            value: "2",
            list: "a",
            index: 0,
            fixed,
        }),
    ).toEqual({ a: ["home", "2", "1", "end"] });
    expect(
        moveSortableItem({
            values: { a: ["home", "1"], b: ["2", "end"] },
            value: "1",
            list: "b",
            index: 1,
            fixed,
        }),
    ).toEqual({ a: ["home"], b: ["2", "end", "1"] });
});

test("a value is found in its list", () => {
    expect(listOf({ a: ["1"], b: ["2"] }, "2")).toBe("b");
    expect(listOf({ a: [] }, "2")).toBeUndefined();
});

test("a value that no list holds changes nothing", () => {
    const values = { a: ["1", "2"] };

    expect(
        moveSortableItem({
            values,
            value: "9",
            list: "a",
            index: 0,
            fixed: none,
        }),
    ).toBe(values);
});

test("a list with no values yet takes the item", () => {
    expect(
        moveSortableItem({
            values: { a: ["1"] },
            value: "1",
            list: "b",
            index: 0,
            fixed: none,
        }),
    ).toEqual({ a: [], b: ["1"] });
});
