import { afterEach, expect, test, vi } from "vitest";
import {
    addDays,
    addMonths,
    currentDay,
    dayOfKey,
    formatDay,
    monthWeeks,
    partsOfDay,
    weekNumberOf,
    weekdayOf,
} from "../calendar-days.js";

afterEach(() => {
    vi.useRealTimers();
});

test("the current day is the day on the user's own clock", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 26, 23, 59));
    expect(currentDay()).toBe("2026-12-26");

    vi.setSystemTime(new Date(2027, 0, 1, 0, 0));
    expect(currentDay()).toBe("2027-01-01");
});

test.each([
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-01-01", -1, "2026-12-31"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-02-28", 1, "2026-03-01"],
    ["2026-03-28", 2, "2026-03-30"],
    ["2026-05-10", 0, "2026-05-10"],
])("%s and %i days is %s", (day, count, result) => {
    expect(addDays(day, count)).toBe(result);
});

test.each([
    ["2026-01-31", 1, "2026-02-28"],
    ["2028-01-31", 1, "2028-02-29"],
    ["2028-02-29", 12, "2029-02-28"],
    ["2026-03-31", -1, "2026-02-28"],
    ["2026-12-15", 1, "2027-01-15"],
    ["2026-01-15", -1, "2025-12-15"],
    ["2026-05-31", 0, "2026-05-31"],
])("%s and %i months is %s", (day, count, result) => {
    expect(addMonths(day, count)).toBe(result);
});

test.each([
    ["2026-12-26", 6],
    ["2026-12-27", 0],
    ["2028-02-29", 2],
])("the weekday of %s is %i", (day, weekday) => {
    expect(weekdayOf(day)).toBe(weekday);
});

test.each([
    ["2026-12-26", 7, 2, 31],
    ["2026-12-26", 1, 1, 31],
    ["2026-02-10", 7, 0, 28],
    ["2028-02-10", 1, 1, 29],
    ["2026-11-01", 1, 6, 30],
])(
    "the month of %s with weeks from day %i has %i places before its first day",
    (day, weekStart, before, length) => {
        const weeks = monthWeeks(day, weekStart);
        const places = weeks.flat();
        const month = day.slice(0, 7);

        expect(weeks).toHaveLength(6);
        expect(weeks.every((week) => week.length === 7)).toBe(true);
        expect(places.indexOf(`${month}-01`)).toBe(before);
        expect(places.filter((place) => place !== null)).toEqual(
            Array.from({ length }, (_, index) => addDays(`${month}-01`, index)),
        );
    },
);

/** The day is a Saturday, and weeks start on Sunday unless a row says so. */
test.each([
    [{ key: "ArrowRight" }, "2026-12-27"],
    [{ key: "ArrowLeft" }, "2026-12-25"],
    [{ key: "ArrowRight", rightToLeft: true }, "2026-12-25"],
    [{ key: "ArrowLeft", rightToLeft: true }, "2026-12-27"],
    [{ key: "ArrowDown" }, "2027-01-02"],
    [{ key: "ArrowUp" }, "2026-12-19"],
    [{ key: "Home" }, "2026-12-20"],
    [{ key: "End" }, "2026-12-26"],
    [{ key: "Home", weekStart: 1 }, "2026-12-21"],
    [{ key: "End", weekStart: 1 }, "2026-12-27"],
    [{ key: "PageDown" }, "2027-01-26"],
    [{ key: "PageUp" }, "2026-11-26"],
    [{ key: "PageDown", shiftKey: true }, "2027-12-26"],
    [{ key: "PageUp", shiftKey: true }, "2025-12-26"],
    [{ key: "Enter" }, undefined],
])("the key %o goes to %s", (input, result) => {
    expect(dayOfKey({ day: "2026-12-26", weekStart: 7, ...input })).toBe(
        result,
    );
});

test("a day and a day with a time are written in the words of a language", () => {
    expect(formatDay("2026-12-26", "en", { dateStyle: "long" })).toBe("December 26, 2026");
    expect(formatDay("2026-12-26", "de", { dateStyle: "long" })).toBe("26. Dezember 2026");
    expect(
        formatDay("2026-12-26T14:30", "en", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        }),
    ).toBe("14:30");
});

test("the Persian and the Hijri calendar have their own years and months", () => {
    expect(partsOfDay("2026-12-26", "persian")).toEqual({
        year: 1405,
        month: 10,
        date: 5,
    });
    // The first day of the Persian year 1406, and of the Hijri year 1449.
    expect(partsOfDay("2027-03-21", "persian")).toEqual({
        year: 1406,
        month: 1,
        date: 1,
    });
    expect(partsOfDay("2027-06-06", "hijri")).toEqual({
        year: 1449,
        month: 1,
        date: 1,
    });
});

test.each(["persian", "hijri"] as const)(
    "months of the %s calendar keep the day, or stop at the end of a short one",
    (system) => {
        const day = "2026-12-26";
        const { date } = partsOfDay(day, system);
        for (const count of [-25, -1, 1, 14]) {
            const moved = addMonths(day, count, system);
            expect(partsOfDay(moved, system).date).toBe(date);
            expect(addMonths(moved, -count, system)).toBe(day);
        }

        // The 30th of a month that has 30 days, and then one that has 29.
        let long = day;
        while (partsOfDay(long, system).date !== 30) long = addDays(long, 1);
        const lengths = Array.from({ length: 24 }, (_, count) => {
            const moved = addMonths(long, count, system);

            return partsOfDay(moved, system).date === 30
                ? 30
                : partsOfDay(addDays(moved, 1), system).date;
        });
        expect(lengths).toContain(1);
    },
);

test.each([
    ["2026-12-26", 1, 52],
    ["2027-01-01", 1, 53],
    ["2027-01-04", 1, 1],
    ["2027-01-01", 0, 1],
    ["2027-01-03", 0, 2],
])("%s is in a week, when weeks start on day %d: %d", (day, start, week) => {
    expect(weekNumberOf(day, start)).toBe(week);
});
