import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createToastQueue, type ToastQueueType } from "../toast-queue.js";

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    vi.useRealTimers();
});

/** The title of each message, and whether it is leaving. */
function shown(queue: ToastQueueType) {
    return queue.list().map(({ title, leaving }) => [title, leaving]);
}

test("messages get their own ids and a status, oldest first", () => {
    const queue = createToastQueue();

    expect(queue.add({ title: "a" })).toBe(1);
    expect(queue.add({ title: "b", status: "warn" })).toBe(2);
    expect(queue.add({ title: "c", status: "info" })).toBe(3);
    expect(queue.list()).toEqual([
        { title: "a", id: 1, status: "neutral", leaving: false },
        { title: "b", id: 2, status: "warn", leaving: false },
        { title: "c", id: 3, status: "info", leaving: false },
    ]);
});

test.each([
    [{}, 5000],
    [{ duration: 100 }, 100],
    [{ status: "pending" as const, duration: 100 }, 100],
])("a message %o closes itself after %i milliseconds", (input, time) => {
    const queue = createToastQueue();
    queue.add({ title: "a", ...input });

    vi.advanceTimersByTime(time - 1);
    expect(shown(queue)).toEqual([["a", false]]);
    vi.advanceTimersByTime(1);
    expect(shown(queue)).toEqual([["a", true]]);
});

test.each([
    { status: "pending" as const },
    { duration: Infinity },
    { action: { label: "Undo", onClick: vi.fn() } },
])("a message %o stays until it is closed", (input) => {
    const queue = createToastQueue();
    const id = queue.add({ title: "a", ...input });
    queue.pause();
    queue.resume();

    vi.advanceTimersByTime(1_000_000);
    expect(shown(queue)).toEqual([["a", false]]);
    queue.close(id);
    expect(shown(queue)).toEqual([["a", true]]);
});

test("a changed message starts its time again and keeps its status unless it says", () => {
    const queue = createToastQueue();
    const id = queue.add({ title: "a", status: "pending" });
    queue.add({ title: "other", duration: Infinity });

    queue.update(id, { title: "b" });
    vi.advanceTimersByTime(1_000_000);
    expect(queue.list()[0]).toMatchObject({ title: "b", status: "pending" });

    queue.update(id, { status: "success" });
    vi.advanceTimersByTime(4000);
    queue.update(id, { title: "c" });
    vi.advanceTimersByTime(4999);
    expect(queue.list()[0]).toMatchObject({
        title: "c",
        status: "success",
        leaving: false,
    });
    vi.advanceTimersByTime(1);
    expect(shown(queue)).toEqual([
        ["c", true],
        ["other", false],
    ]);

    queue.update(id, { title: "d" });
    expect(shown(queue)[0]).toEqual(["d", false]);
});

test("closing or changing a message that is not there changes nothing", () => {
    const queue = createToastQueue();
    const id = queue.add({ title: "a" });
    queue.close(id);
    const list = queue.list();
    const callback = vi.fn();
    queue.subscribe(callback);

    queue.close(id);
    queue.close(99);
    queue.update(99, { title: "b" });

    expect(queue.list()).toBe(list);
    expect(callback).not.toHaveBeenCalled();
});

test("a removed message is gone and its time does not close anything", () => {
    const queue = createToastQueue();
    const first = queue.add({ title: "a" });
    queue.add({ title: "b", duration: 9000 });

    queue.remove(first);
    expect(shown(queue)).toEqual([["b", false]]);
    vi.advanceTimersByTime(5000);
    expect(shown(queue)).toEqual([["b", false]]);
});

test("paused time does not count, and it goes on from where it stopped", () => {
    const queue = createToastQueue();
    queue.resume();
    queue.add({ title: "a" });
    vi.advanceTimersByTime(3000);
    queue.pause();
    queue.pause();
    queue.add({ title: "b", duration: 1000 });

    vi.advanceTimersByTime(1_000_000);
    expect(shown(queue)).toEqual([
        ["a", false],
        ["b", false],
    ]);

    queue.resume();
    queue.resume();
    vi.advanceTimersByTime(999);
    expect(shown(queue)).toEqual([
        ["a", false],
        ["b", false],
    ]);
    vi.advanceTimersByTime(1);
    expect(shown(queue)).toEqual([
        ["a", false],
        ["b", true],
    ]);
    vi.advanceTimersByTime(1000);
    expect(shown(queue)).toEqual([
        ["a", true],
        ["b", true],
    ]);
});

test("a listener hears each change until it stops", () => {
    const queue = createToastQueue();
    const callback = vi.fn();
    const stop = queue.subscribe(callback);

    const id = queue.add({ title: "a" });
    queue.close(id);
    queue.remove(id);
    expect(callback).toHaveBeenCalledTimes(3);

    stop();
    queue.add({ title: "b" });
    expect(callback).toHaveBeenCalledTimes(3);
});
