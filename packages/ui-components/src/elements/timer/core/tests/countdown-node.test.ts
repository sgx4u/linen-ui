import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { startCountdown, type CountdownPartsType } from "../countdown.js";

beforeEach(() => {
    vi.useFakeTimers({ now: 0 });
});

afterEach(() => {
    vi.useRealTimers();
});

test("the parts are days, hours, minutes and seconds", () => {
    const seen: CountdownPartsType[] = [];
    const stop = startCountdown({
        moment: ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000,
        onTick: (parts) => seen.push(parts),
    });
    stop();

    expect(seen).toEqual([
        { days: 2, hours: 3, minutes: 4, seconds: 5, done: false },
    ]);
});

test("a whole day has no hours beyond it, and a whole hour no minutes", () => {
    for (const [seconds, days, hours] of [
        [86_400, 1, 0],
        [3600, 0, 1],
    ] as const) {
        const onTick = vi.fn();
        startCountdown({ moment: seconds * 1000, onTick })();
        expect(onTick.mock.calls).toEqual([
            [{ days, hours, minutes: 0, seconds: 0, done: false }],
        ]);
    }
});

test("it ticks on each whole second of the moment, and is done once", () => {
    const seen: [number, number, boolean][] = [];
    startCountdown({
        moment: 2500,
        onTick: ({ seconds, done }) => seen.push([Date.now(), seconds, done]),
    });
    vi.advanceTimersByTime(10_000);

    expect(seen).toEqual([
        [0, 3, false],
        [500, 2, false],
        [1500, 1, false],
        [2500, 0, true],
    ]);
});

test("a moment that has passed is done at once, and stop ends the ticks", () => {
    const past = vi.fn();
    startCountdown({ moment: -1, onTick: past });
    expect(past).toHaveBeenCalledOnce();
    expect(past.mock.calls[0]?.[0]).toMatchObject({ seconds: 0, done: true });

    const stopped = vi.fn();
    startCountdown({ moment: 5000, onTick: stopped })();
    vi.advanceTimersByTime(10_000);
    expect(stopped).toHaveBeenCalledOnce();
});

test("a first tick that throws is reported, and the ticks go on until stopped", () => {
    const reports: (() => void)[] = [];
    const report = vi
        .spyOn(globalThis, "queueMicrotask")
        .mockImplementation((task) => reports.push(task));
    try {
        const onTick = vi.fn().mockImplementationOnce(() => {
            throw new Error("no");
        });
        const stop = startCountdown({ moment: 5000, onTick });
        expect(reports).toHaveLength(1);
        expect(reports[0]).toThrow("no");

        vi.advanceTimersByTime(1000);
        expect(onTick).toHaveBeenCalledTimes(2);

        stop();
        vi.advanceTimersByTime(10_000);
        expect(onTick).toHaveBeenCalledTimes(2);
    } finally {
        report.mockRestore();
    }
});

test("a timer that runs early does not report a second twice", () => {
    const seen: number[] = [];
    startCountdown({
        // A part of a second, however small, counts as a whole one.
        moment: 2100,
        onTick: ({ seconds }) => seen.push(seconds),
    });
    expect(seen).toEqual([3]);

    // The timer for 100 runs while the clock says 99.
    vi.setSystemTime(-1);
    vi.advanceTimersByTime(100);
    expect(seen).toEqual([3]);
    vi.advanceTimersByTime(10_000);
    expect(seen).toEqual([3, 2, 1, 0]);
});
