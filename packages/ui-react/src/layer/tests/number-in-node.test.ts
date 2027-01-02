import { expect, test } from "vitest";
import { numberIn } from "../number-in.js";

test.each([
    ["1,200", 1200],
    ["-3.5", -3.5],
    ["€12.50", 12.5],
    ["40%", 40],
    ["$ 7", 7],
    ["0", 0],
    ["1,234,567.8", 1234567.8],
    ["12,34,567", 1234567],
    ["−5", -5],
    ["-$5.00", -5],
    ["−€1,200", -1200],
    ["$-5.00", -5],
    ["CHF 12", 12],
    ["CHF -12", -12],
    ["US$1,200", 1200],
    ["R$ 7", 7],
    ["Rs 500", 500],
    ["S/ 5.00", 5],
    ["kr 1,200", 1200],
    ["+12%", 12],
    ["+$5.00", 5],
    ["$+5.00", 5],
    ["+-5", undefined],
    ["--5", undefined],
    ["-$-5", undefined],
    ["1,5", undefined],
    ["€12,50", undefined],
    ["", undefined],
    ["12 days", undefined],
    ["2026-01-02", undefined],
    ["none", undefined],
    // Codes with a number in them, which sort as words.
    ["UI-101", undefined],
    ["B1", undefined],
    ["v2", undefined],
    ["#12", undefined],
    ["CHF12", undefined],
])("the number in %j is %j", (text, number) => {
    expect(numberIn(text)).toBe(number);
});
