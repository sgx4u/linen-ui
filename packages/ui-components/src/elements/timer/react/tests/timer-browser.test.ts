import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Timer, type TimerPropsType } from "../timer.js";

const host = document.createElement("div");
let root: Root;

beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.useFakeTimers({
        now: 0,
        toFake: ["Date", "setTimeout", "clearTimeout"],
    });
    root = createRoot(host);
});

afterEach(() => {
    act(() => {
        root.unmount();
    });
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

/** Renders a Timer in the shared root, or gives it new props. */
function draw(props: TimerPropsType): void {
    act(() => {
        root.render(createElement(Timer, props));
    });
}

/** Moves the fake clock forward and lets React apply the ticks. */
function pass(milliseconds: number): void {
    act(() => {
        vi.advanceTimersByTime(milliseconds);
    });
}

/** The time shown, such as `0d 0h 1m 2s`. */
const digits = () => host.querySelector('[aria-hidden="true"]')?.textContent;
/** The words announced at the end; empty before it. */
const status = () => host.querySelector('[role="status"]')?.textContent;

test("it counts down, then says the end and calls onEnd once", () => {
    const onEnd = vi.fn();
    draw({ endsAt: "1970-01-01T00:01:02Z", onEnd });
    expect(digits()).toBe("0d 0h 1m 2s");
    expect(status()).toBe("");

    pass(2000);
    expect(digits()).toBe("0d 0h 1m 0s");
    pass(60_000);
    expect(digits()).toBe("0d 0h 0m 0s");
    expect(status()).toBe("Time is up.");
    pass(10_000);
    expect(onEnd).toHaveBeenCalledOnce();
});

test("a new callback does not start again, and a new moment does", () => {
    const first = vi.fn();
    const second = vi.fn();
    draw({ endsAt: "1970-01-01T00:00:05Z", onEnd: first });
    draw({ endsAt: "1970-01-01T00:00:05Z", onEnd: second });
    pass(5000);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();

    draw({ endsAt: "1970-01-01T00:00:09Z", onEnd: second });
    expect(digits()).toBe("0d 0h 0m 4s");
    expect(status()).toBe("");
});

test("text that is not a date shows zeros and never ends", () => {
    const onEnd = vi.fn();
    draw({ endsAt: "soon", onEnd });
    pass(5000);

    expect(digits()).toBe("0d 0h 0m 0s");
    expect(status()).toBe("");
    expect(onEnd).not.toHaveBeenCalled();
});

test("the letters after the numbers are those of the app", () => {
    draw({
        endsAt: "1970-01-01T00:01:02Z",
        labels: { days: " j", seconds: " s" },
    });

    expect(digits()).toBe("0 j 0h 1m 2 s");
});

test("the words for a screen reader are those of the app, and the state is an attribute", () => {
    draw({
        endsAt: "1970-01-01T00:01:02Z",
        label: "Temps restant",
        timeText: ({ minutes, seconds }) => `${minutes} min ${seconds} s`,
        endLabel: "Terminé",
    });
    const timer = host.querySelector("[role=timer]");
    expect(timer?.getAttribute("aria-label")).toBe("Temps restant");
    expect(timer?.textContent).toContain("1 min 2 s");
    expect(timer?.getAttribute("data-state")).toBe("running");

    pass(62_000);
    expect(status()).toBe("Terminé");
    expect(timer?.getAttribute("data-state")).toBe("ended");
});

test("a moment that has passed calls onEnd at once", () => {
    const onEnd = vi.fn();
    draw({ endsAt: "1969-12-31T23:59:59Z", onEnd });

    expect(onEnd).toHaveBeenCalledOnce();
    expect(status()).toBe("Time is up.");
});
