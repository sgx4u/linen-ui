import { expect, test } from "vitest";
import { formatTime, parseTime, stepTime, timeWithin } from "../time-of-day.js";

test.each([
    ["", 0, 0, 0],
    ["14", 14, 0, 0],
    ["14:30", 14, 30, 0],
    ["23:59:59", 23, 59, 59],
    ["00:00:05", 0, 0, 5],
])("%j is read", (text, hour, minute, second) => {
    expect(parseTime(text)).toEqual({ hour, minute, second });
});

test.each([
    ["09:05", false],
    ["00:00", false],
    ["23:59:59", true],
    ["14:30:00", true],
])("%s is the same after it is read and written", (text, seconds) => {
    expect(formatTime(parseTime(text), seconds)).toBe(text);
});

test("the seconds are left out when they are not asked for", () => {
    expect(formatTime({ hour: 9, minute: 5, second: 30 }, false)).toBe("09:05");
});

test.each([
    ["08:00", "09:00"],
    ["12:15", "12:15"],
    ["18:00", "17:30"],
])("%s is moved to %s, between 09:00 and 17:30", (time, expected) => {
    expect(
        timeWithin({
            time: parseTime(time),
            min: "09:00",
            max: "17:30",
            seconds: false,
        }),
    ).toBe(expected);
});

test.each([
    ["23:00:00", "hour", 1, "00:00:00"],
    ["00:00:00", "hour", -1, "23:00:00"],
    ["09:00:00", "half", 1, "21:00:00"],
    ["09:07:00", "minute", 1, "09:15:00"],
    ["09:07:00", "minute", -1, "09:00:00"],
    ["09:45:00", "minute", 1, "10:00:00"],
    ["00:00:00", "minute", -1, "23:45:00"],
    ["09:00:59", "second", 1, "09:00:00"],
    ["09:00:00", "second", -1, "09:00:59"],
] as const)("%s, the %s by %i is %s", (time, part, by, expected) => {
    expect(
        formatTime(
            stepTime({ time: parseTime(time), part, by, minuteStep: 15 }),
            true,
        ),
    ).toBe(expected);
});
