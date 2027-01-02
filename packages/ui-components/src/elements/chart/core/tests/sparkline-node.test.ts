import { expect, test } from "vitest";
import { sparklineShape } from "../sparkline-shapes.js";

test("a line uses the height for its range", () => {
    const shape = sparklineShape([1, 3, 2], "line");

    expect(shape.line).toBe("M0 90L50 10L100 50");
    expect([shape.high, shape.low]).toEqual([1, 0]);
});

test("a flat line, one number and no numbers", () => {
    expect(sparklineShape([4, 4, 4], "line").line).toBe("M0 50L50 50L100 50");
    expect(sparklineShape([4, 4], "line").high).toBe(-1);
    expect(sparklineShape([7], "line").line).toBe("M0 50L100 50");
    expect(sparklineShape([7], "line").points).toEqual([{ x: 100, y: 50 }]);
    expect(sparklineShape([], "area")).toMatchObject({ line: "", points: [] });
});

test("bars start at zero and go both ways", () => {
    const [up, down, none] = sparklineShape([2, -2, 0], "bar").bars;

    expect([up?.y, up?.height]).toEqual([10, 40]);
    expect([down?.y, down?.height]).toEqual([50, 40]);
    expect(none?.height).toBe(3);
    expect(sparklineShape([0, 0], "bar").bars[0]?.y).toBe(87);
});

test("an area fills to zero, or to the edge nearest it", () => {
    expect(sparklineShape([-2, 2], "area").area).toBe("M0 90L100 10L100 50L0 50Z");
    expect(sparklineShape([2, 4], "area").area).toContain("L100 90L0 90Z");
    expect(sparklineShape([-4, -2], "area").area).toContain("L100 10L0 10Z");
});

test("a flat area fills down to the floor", () => {
    expect(sparklineShape([0, 0], "area").area).toBe("M0 50L100 50L100 90L0 90Z");
});
