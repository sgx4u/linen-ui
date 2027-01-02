import { expect, test } from "vitest";
import { overflowVisibleCount } from "../overflow-count.js";
import {
    overflowListClassName,
    overflowListDefinition,
} from "../overflow-list-definition.js";
import fixture from "./overflow-list.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(overflowListDefinition.schema).toEqual(fixture.schema);
});

test("the line has the space between its items", () => {
    expect(overflowListClassName({ gap: "xl" })).toContain("gap-4");
});

test.each([
    { name: "all that fits", widths: [50, 50], room: 108, shown: 2 },
    { name: "a hair over", widths: [50, 50], room: 107.6, shown: 2 },
    { name: "room for the button", widths: [50, 50, 50], room: 150, shown: 1 },
    { name: "only the button", widths: [200], room: 60, shown: 0 },
    { name: "no items", widths: [], room: 0, shown: 0 },
])("$name", ({ widths, room, shown }) => {
    expect(
        overflowVisibleCount({
            widths,
            gap: 8,
            more: 40,
            room,
            minVisible: 0,
        }),
    ).toBe(shown);
});

test("minVisible keeps items that do not fit, up to all there are", () => {
    const input = { widths: [80, 80], gap: 8, more: 40, room: 50 };

    expect(overflowVisibleCount({ ...input, minVisible: 1 })).toBe(1);
    expect(overflowVisibleCount({ ...input, minVisible: 5 })).toBe(2);
});
