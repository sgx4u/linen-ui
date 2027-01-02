import { expect, test, vi } from "vitest";
import { createChangePipeline, type ChangeType } from "../change-pipeline.js";

test("a Change carries its Origin, and an identical value is not a Change", () => {
    const pipeline = createChangePipeline({ count: 0 });
    const first = pipeline.commit({ name: "count", value: 1, origin: "user" });

    expect(first).toMatchObject({
        origin: "user",
        name: "count",
        previous: 0,
        value: 1,
        cancelled: false,
    });
    expect(pipeline.get("count")).toBe(1);
    expect(
        pipeline.commit({ name: "count", value: 1, origin: "agent" }),
    ).toBeUndefined();
    expect(pipeline.records()).toEqual([first]);
});

test("a callback can cancel a Change, which leaves state unchanged and records the Origin", () => {
    const pipeline = createChangePipeline({ open: false });
    const stop = pipeline.subscribe((change) => {
        if (change.origin === "agent") return false;
        return undefined;
    });

    const cancelled = pipeline.commit({
        name: "open",
        value: true,
        origin: "agent",
    });

    expect(cancelled?.cancelled).toBe(true);
    expect(pipeline.get("open")).toBe(false);
    expect(pipeline.records()[0]?.origin).toBe("agent");

    const applied = pipeline.commit({
        name: "open",
        value: true,
        origin: "editor",
    });
    expect(applied?.cancelled).toBe(false);
    expect(pipeline.get("open")).toBe(true);

    stop();
    stop();

    pipeline.commit({ name: "open", value: false, origin: "agent" });

    expect(pipeline.get("open")).toBe(false);
});

test("a callback that unsubscribes another during a commit does not skip the next one", () => {
    const pipeline = createChangePipeline({ count: 0 });
    const calls: string[] = [];
    /** Unsubscribes the first callback. */
    let stopFirst: () => void = () => undefined;
    stopFirst = pipeline.subscribe(() => {
        calls.push("first");
        stopFirst();
    });
    pipeline.subscribe(() => {
        calls.push("second");
    });

    pipeline.commit({ name: "count", value: 1, origin: "user" });
    pipeline.commit({ name: "count", value: 2, origin: "user" });

    expect(calls).toEqual(["first", "second", "second"]);
});

test("a callback removed by an earlier callback does not run for that commit", () => {
    const pipeline = createChangePipeline({ count: 0 });
    const calls: string[] = [];
    /** Unsubscribes the second callback. */
    let stopSecond: () => void = () => undefined;
    pipeline.subscribe(() => {
        calls.push("first");
        stopSecond();
    });
    stopSecond = pipeline.subscribe(() => {
        calls.push("second");
    });
    pipeline.subscribe(() => {
        calls.push("third");
    });

    pipeline.commit({ name: "count", value: 1, origin: "user" });

    expect(calls).toEqual(["first", "third"]);
});

test("the log keeps the newest records up to logLimit, 1000 by default", () => {
    const small = createChangePipeline({ count: 0 }, { logLimit: 2 });
    for (let value = 1; value <= 5; value += 1) {
        small.commit({ name: "count", value, origin: "user" });
    }
    expect(small.records().map((change) => change.value)).toEqual([4, 5]);
    expect(small.get("count")).toBe(5);

    const none = createChangePipeline({ count: 0 }, { logLimit: 0 });
    none.commit({ name: "count", value: 1, origin: "user" });
    expect(none.records()).toEqual([]);

    const all = createChangePipeline({ count: 0 }, { logLimit: Infinity });
    const standard = createChangePipeline({ count: 0 });
    for (let value = 1; value <= 1005; value += 1) {
        all.commit({ name: "count", value, origin: "user" });
        standard.commit({ name: "count", value, origin: "user" });
    }
    expect(all.records()).toHaveLength(1005);
    expect(standard.records()).toHaveLength(1000);
    expect(standard.records()[0]?.value).toBe(6);
});

test("a logLimit that is negative or not a number is rejected", () => {
    for (const logLimit of [-1, Number.NaN]) {
        expect(() => createChangePipeline({}, { logLimit })).toThrow("logLimit must be 0 or more.");
    }
});

test("each subscription is its own: a stale unsubscribe keeps a newer one", () => {
    const pipeline = createChangePipeline({ a: 0 });
    const callback = vi.fn();
    const first = pipeline.subscribe(callback);
    first();
    pipeline.subscribe(callback);
    first();
    pipeline.commit({ name: "a", value: 1, origin: "user" });
    expect(callback).toHaveBeenCalledTimes(1);
});

test("two subscriptions of one callback are independent", () => {
    const pipeline = createChangePipeline({ a: 0 });
    const callback = vi.fn();
    const one = pipeline.subscribe(callback);
    pipeline.subscribe(callback);
    one();
    pipeline.commit({ name: "a", value: 1, origin: "user" });
    expect(callback).toHaveBeenCalledTimes(1);
});

test("a name the state does not hold is undefined, also an inherited one", () => {
    const pipeline = createChangePipeline({});

    expect(pipeline.get("toString")).toBeUndefined();
    expect(
        pipeline.commit({ name: "toString", value: undefined, origin: "user" }),
    ).toBeUndefined();
    expect(
        pipeline.commit({ name: "toString", value: "x", origin: "user" }),
    ).toMatchObject({ previous: undefined, value: "x" });
    expect(pipeline.get("toString")).toBe("x");
});

test("a Change records the value it replaced when a callback commits the same name", () => {
    const pipeline = createChangePipeline({ count: 0 });
    let nested = true;
    pipeline.subscribe(() => {
        if (!nested) return;

        nested = false;
        pipeline.commit({ name: "count", value: 2, origin: "agent" });
    });

    const change = pipeline.commit({ name: "count", value: 1, origin: "user" });

    expect(change).toMatchObject({ previous: 2, value: 1 });
    expect(pipeline.get("count")).toBe(1);
    expect(pipeline.records().map((record) => record.previous)).toEqual([0, 2]);
});

test("a commit whose value a callback already set is not a Change", () => {
    const pipeline = createChangePipeline({ count: 0 });
    let nested = true;
    pipeline.subscribe(() => {
        if (!nested) return;

        nested = false;
        pipeline.commit({ name: "count", value: 1, origin: "agent" });
    });

    expect(
        pipeline.commit({ name: "count", value: 1, origin: "user" }),
    ).toBeUndefined();
    expect(pipeline.records()).toHaveLength(1);
    expect(pipeline.get("count")).toBe(1);
});

test("a callback that throws is reported and does not stop the commit", () => {
    const reported: unknown[] = [];
    vi.spyOn(globalThis, "queueMicrotask").mockImplementation((callback) => {
        try {
            callback();
        } catch (error) {
            reported.push(error);
        }
    });
    const pipeline = createChangePipeline({ count: 0 });
    const boom = new Error("boom");
    const later = vi.fn();
    pipeline.subscribe(() => {
        throw boom;
    });
    pipeline.subscribe(later);

    const change = pipeline.commit({ name: "count", value: 1, origin: "user" });

    expect(change).toMatchObject({ value: 1, cancelled: false });
    expect(pipeline.get("count")).toBe(1);
    expect(pipeline.records()).toHaveLength(1);
    expect(later).toHaveBeenCalledOnce();
    expect(reported).toEqual([boom]);
    vi.restoreAllMocks();
});

test("a callback sees the whole Change before it is applied, and no call for the current value", () => {
    const pipeline = createChangePipeline({ open: true });
    const seen: ChangeType[] = [];
    pipeline.subscribe((change) => void seen.push(change));

    pipeline.commit({ name: "open", value: true, origin: "user" });
    expect(seen).toEqual([]);
    pipeline.commit({ name: "open", value: false, origin: "agent" });
    expect(seen).toEqual([
        {
            origin: "agent",
            name: "open",
            previous: true,
            value: false,
            cancelled: false,
        },
    ]);
});
