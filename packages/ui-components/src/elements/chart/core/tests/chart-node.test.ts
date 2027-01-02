import { expect, test } from "vitest";
import { chartColor, chartDash, chartDefinition } from "../chart-definition.js";
import fixture from "./chart.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(chartDefinition.schema).toEqual(fixture.schema);
});

test("eight series get a color of their own, and the rest the same grey", () => {
    const colors = Array.from({ length: 8 }, (_, index) => chartColor(index));

    expect(colors[0]).toBe("var(--tone-2-dark)");
    expect(new Set(colors).size).toBe(8);
    expect(chartColor(8)).toBe("var(--muted-dark)");
    expect(chartColor(20)).toBe("var(--muted-dark)");
});

test("the first line is solid, and the lines past the list share the dots", () => {
    expect(chartDash(0)).toBe("");
    expect(chartDash(1)).toBe("6 5");
    expect(chartDash(20)).toBe("1 3");
});
