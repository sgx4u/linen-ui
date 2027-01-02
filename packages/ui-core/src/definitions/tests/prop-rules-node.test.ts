import { expect, test } from "vitest";
import { formatProblem } from "../prop-rules.js";

test.each([
    ["2030-01-31T09:00:00Z", true],
    ["2030-01-31T23:59:59.123+05:30", true],
    ["2028-02-29T00:00:00Z", true],
    ["2030-02-29T00:00:00Z", false],
    ["2030-13-01T09:00:00Z", false],
    ["2030-01-00T09:00:00Z", false],
    ["2030-01-31T24:00:00Z", false],
    ["2030-01-31T09:60:00Z", false],
    ["2030-01-31T09:00:00+25:00", false],
    ["2030-01-31T09:00:00", false],
    ["2030-01-31", false],
])("whether %j is a date and time with a zone: %s", (value, valid) => {
    expect(formatProblem([value], "date-time") === undefined).toBe(valid);
});

test.each([
    ["local-date-time", ["2030-01-31T09:00", "2030-01-31T23:59:30"]],
    ["date", ["2030-01-31", "2028-02-29"]],
    ["time", ["00:00", "23:59", "09:00:30"]],
    ["locale", ["en", "en-US", "zh-Hant-TW"]],
    ["time-zone", ["UTC", "Asia/Kolkata"]],
    ["shortcut", ["mod+k", "Ctrl+Shift+Esc", "?", "alt+plus", "modal"]],
    ["mask", ["##/##", "AA-***", "+1 (###)", "\\##", "\\\\#"]],
    ["page-url", ["/blog?page={page}", "#{page}", "https://a.b/{page}/c"]],
] as const)("the format %s takes %j", (format, values) => {
    expect(formatProblem(values, format)).toBeUndefined();
});

test.each([
    [
        "local-date-time",
        [
            "2030-01-31",
            "2030-01-31T24:00",
            "2030-02-30T09:00",
            "2030-01-31T09:00Z",
        ],
        'a local-date-time, such as "2030-01-31T09:00"',
    ],
    [
        "date",
        [
            "",
            "next monday",
            "January 2030",
            "2030-02-30",
            "2030-01-31T09:00",
            "2030-1-1",
        ],
        'a date, such as "2030-01-31"',
    ],
    [
        "time",
        ["", "2 PM", "24:00", "9:00", "09:60", "09:00:60"],
        'a time, such as "09:00"',
    ],
    ["locale", ["", "en_US", "english!"], 'a locale, such as "en-US"'],
    ["time-zone", ["", "Mars/Base"], 'a time-zone, such as "Asia/Kolkata"'],
    [
        "shortcut",
        ["", "Cmd+K", "Ctrl + K", "Ctrl++", "Shift", "k+mod", "Ctrl+K Ctrl+S"],
        'a shortcut, such as "mod+k"',
    ],
    [
        "mask",
        ["", "99/99/9999", "00/00", "MM/YY", "\\#-\\A-\\*"],
        'a mask, such as "##/##"',
    ],
    [
        "page-url",
        ["", "/orders?page=", "/{n}", "/{Page}", " javascript:go({page})"],
        'a page-url, such as "/blog?page={page}"',
    ],
] as const)("the format %s takes none of %j", (format, values, rule) => {
    for (const value of values) {
        expect(formatProblem([value], format), value).toBe(rule);
    }
});
