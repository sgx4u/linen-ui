import { expect, test } from "vitest";
import {
    floatingWindowDefinition,
    floatingWindowHandles,
} from "../floating-window-definition.js";
import { fitRect, resizeRect, startingPlace } from "../geometry.js";
import fixture from "./floating-window.fixture.json" with { type: "json" };

const bounds = { width: 1000, height: 600 };
const minimum = { width: 240, height: 160 };
const rect = { x: 100, y: 100, width: 300, height: 200 };

test("the generated schema matches the Definition", () => {
    expect(floatingWindowDefinition.schema).toEqual(fixture.schema);
    expect(floatingWindowHandles).toHaveLength(8);
});

test("a window is kept inside its bounds and their margin", () => {
    expect(fitRect({ ...rect, x: 900, y: -50 }, bounds, minimum)).toEqual({
        ...rect,
        x: 692,
        y: 8,
    });
});

test("a size under the minimum grows to it", () => {
    expect(
        fitRect({ ...rect, width: 100, height: 100 }, bounds, minimum),
    ).toEqual({ ...rect, width: 240, height: 160 });
});

test("bounds smaller than the minimum win", () => {
    expect(fitRect(rect, { width: 200, height: 100 }, minimum)).toEqual({
        x: 8,
        y: 8,
        width: 184,
        height: 84,
    });
});

test("an edge that moves leaves the other one, and stops", () => {
    expect(
        resizeRect(rect, { x: -1, y: -1 }, -20, 500, bounds, minimum),
    ).toEqual({ x: 80, y: 140, width: 320, height: 160 });
    expect(resizeRect(rect, { x: 1, y: 0 }, 5000, 0, bounds, minimum)).toEqual({
        ...rect,
        width: 892,
    });
});

test("it starts near the corner, and at the bottom of a narrow place", () => {
    expect(startingPlace({ width: 1200, height: 800 })).toEqual({
        x: 24,
        y: 24,
    });
    expect(startingPlace({ width: 375, height: 700 }).y).toBe(700);
});
