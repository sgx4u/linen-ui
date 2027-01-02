import { expect, test } from "vitest";
import { heatmapColor } from "../heatmap-classes.js";
import { heatLevel, heatmapWeeks } from "../heatmap-days.js";

test("a number gets a level from 1 to 4", () => {
    expect(
        [0, 1, 2, 3, 4, 5, 8].map((value) => heatLevel(value, 0, 8)),
    ).toEqual([1, 1, 1, 2, 2, 3, 4]);
    expect(heatLevel(-4, -4, 4)).toBe(1);
    expect(heatLevel(0, 0, 0)).toBe(1);
    expect(heatmapColor(4)).toContain("var(--heat) 100%");
});

test("the weeks of a calendar start on the chosen weekday", () => {
    // The 1st of January 2026 is a Thursday.
    const monday = heatmapWeeks("2026-01-01", "2026-02-03", 1);

    expect(monday.weeks[0]).toEqual([
        null,
        null,
        null,
        "2026-01-01",
        "2026-01-02",
        "2026-01-03",
        "2026-01-04",
    ]);
    expect(monday.weeks.at(-1)?.slice(0, 3)).toEqual([
        "2026-02-02",
        "2026-02-03",
        null,
    ]);
    expect(monday.months).toEqual([
        { key: "2026-01", month: 1, weeks: 5 },
        { key: "2026-02", month: 2, weeks: 1 },
    ]);
    expect(heatmapWeeks("2026-01-01", "2026-01-01", 7).weeks[0]?.[4]).toBe("2026-01-01");
});

test("a calendar with no days has no weeks", () => {
    expect(heatmapWeeks("2026-02-02", "2026-02-01", 1).weeks).toEqual([]);
});
