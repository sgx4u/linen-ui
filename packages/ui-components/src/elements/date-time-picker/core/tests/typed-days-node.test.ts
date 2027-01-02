import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
    nearestAllowedDay,
    readTypedDay,
    readTypedRange,
} from "../typed-days.js";

beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 26, 12) });
});
afterEach(() => {
    vi.useRealTimers();
});

test("the nearest day that can be chosen is the next one, or else the last one before", () => {
    /** Whether a day is a Saturday or a Sunday. */
    const isDayDisabled = (day: string): boolean =>
        [0, 6].includes(new Date(day).getUTCDay());

    // A Friday, and the Saturday after it.
    expect(nearestAllowedDay("2026-12-25", { isDayDisabled })).toBe("2026-12-25");
    expect(nearestAllowedDay("2026-12-26", { isDayDisabled })).toBe("2026-12-28");
    const max = "2026-12-27";
    expect(nearestAllowedDay("2026-12-26", { isDayDisabled, max })).toBe("2026-12-25");
    expect(
        nearestAllowedDay("2026-12-26", {
            isDayDisabled,
            max,
            min: "2026-12-26",
        }),
    ).toBeUndefined();
});

test("a phrase is a day and a time, and one may name no time", () => {
    expect(readTypedDay("tomorrow at 5pm", {})).toEqual({
        day: "2026-12-27",
        time: "17:00",
    });
    for (const text of [
        "tomorrow",
        "Dec 12",
        "next month",
        "2 weeks from Monday",
        "in 3 days",
        "in a week",
        "in 2 months",
        "3 days ago",
        "a month ago",
        "this weekend",
        "next weekend",
    ]) {
        expect(readTypedDay(text, {})).toMatchObject({ time: undefined });
    }
    for (const text of [
        "tomorrow at 12am",
        "midnight tomorrow",
        "Dec 12 0:00",
    ]) {
        expect(readTypedDay(text, {})).toMatchObject({ time: "00:00" });
    }
    for (const [text, time] of [
        ["now", "12:00"],
        ["tonight", "18:00"],
        ["in 2 hours", "14:00"],
        ["an hour ago", "11:00"],
        ["noon tomorrow", "12:00"],
        ["in 3 days at 5pm", "17:00"],
    ] as const) {
        expect(readTypedDay(text, {})).toMatchObject({ time });
    }
    expect(readTypedDay("nothing like a day", {})).toBeUndefined();
});

test.each([
    ["tomorrow at 5:07pm", "17:00"],
    ["tomorrow at 5:08pm", "17:15"],
    // The hour that was typed stays.
    ["tomorrow at 5:58pm", "17:45"],
    ["tomorrow", undefined],
])("with a step, the minute of %s goes to the nearest one", (text, time) => {
    expect(readTypedDay(text, { minuteStep: 15 })).toEqual({
        day: "2026-12-27",
        time,
    });
});

test.each([
    ["before the first day", { min: "2026-12-28" }],
    ["after the last day", { max: "2026-12-26" }],
    ["refused", { isDayDisabled: (day: string) => day === "2026-12-27" }],
])("a day %s is not read", (_, limits) => {
    expect(readTypedDay("tomorrow", limits)).toBeUndefined();
});

test("a phrase of a range has its first and last day, and one day is a range", () => {
    expect(readTypedRange("Dec 28-30", {})).toEqual([
        "2026-12-28",
        "2026-12-30",
    ]);
    expect(readTypedRange("tomorrow", {})).toEqual([
        "2026-12-27",
        "2026-12-27",
    ]);
    expect(readTypedRange("nothing like a day", {})).toBeUndefined();
});

test.each([
    ["starts before the first day", { min: "2026-12-29" }],
    ["ends after the last day", { max: "2026-12-29" }],
])("a range that %s is not read", (_, limits) => {
    expect(readTypedRange("Dec 28-30", limits)).toBeUndefined();
});
