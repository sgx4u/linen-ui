import { expect, test } from "vitest";
import { formatRelativeTime } from "@sgx4u/date-time";
import { nextChange } from "../next-change.js";
import { relativeTimeDefinition } from "../relative-time-definition.js";
import fixture from "./relative-time.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(relativeTimeDefinition.schema).toEqual(fixture.schema);
});

const minute = 60_000;
const hour = 60 * minute;

test.each([
    { passed: 0, next: 500 },
    { passed: 1400, next: 100 },
    { passed: 80_000, next: 10_000 },
    { passed: 2.4 * hour, next: hour / 10 },
    { passed: -1500, next: 1 },
    { passed: -100_000, next: 10_001 },
])("after $passed ms the words hold for $next ms", ({ passed, next }) => {
    expect(nextChange({ date: 0, now: passed })).toBe(next);
});

test("the words never change between two ticks", () => {
    const date = Date.UTC(2030, 0, 31, 9);
    /** Gives the words a time after the moment. */
    const wordsAt = (passed: number) =>
        formatRelativeTime({ date, now: date + passed });

    for (let passed = -30 * hour; passed < 30 * hour;) {
        const wait = nextChange({ date: 0, now: passed });
        expect(wordsAt(passed + wait - 1), String(passed)).toBe(
            wordsAt(passed),
        );
        passed += wait;
    }
});
