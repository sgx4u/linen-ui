import { act, createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderToStaticMarkup } from "react-dom/server";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { ProgressButton } from "../progress-button.js";

/** The Button on the page. */
const button = page.getByRole("button", { name: "Upload" });
/** How full the bar is, or `undefined` without one. */
const filled = (): string | null | undefined =>
    document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow");

test("it is a bar while its work runs, full for a moment, and a Button again", async () => {
    let report = (_: number): void => undefined;
    let done = (): void => undefined;
    const onClick = vi.fn((_event: unknown, tell: (value: number) => void) => {
        report = tell;

        return new Promise<void>((resolve) => {
            done = resolve;
        });
    });
    mount(<ProgressButton label="Upload" onClick={onClick} />);
    expect(filled()).toBeUndefined();

    await userEvent.click(button);
    await expect.poll(filled).toBe("0");
    expect(button.element().dataset["running"]).toBe("");
    expect(button.element().getAttribute("aria-busy")).toBe("true");
    expect(document.activeElement).toBe(button.element());
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();

    act(() => {
        report(40.4);
    });
    expect(filled()).toBe("40.4");
    expect(document.body.textContent).toContain("40%");

    done();
    await expect.poll(filled).toBe("100");
    expect(button.element().dataset["done"]).toBe("");
    await expect.poll(filled).toBeUndefined();
    expect(button.element().dataset["running"]).toBeUndefined();
    expect(button.element().parentElement?.hasAttribute("data-running")).toBe(
        false,
    );
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);
});

test("ref receives the button", () => {
    const ref = createRef<HTMLElement>();
    mount(<ProgressButton label="Upload" ref={ref} />);

    expect(ref.current).toBe(button.element());
});

test("work that fails gives the Button back at once", async () => {
    let fail = (_: Error): void => undefined;
    const onError = vi.fn((event: PromiseRejectionEvent) => {
        event.preventDefault();
        event.stopImmediatePropagation();
    });
    // The page reports it, as it does for a Button.
    addEventListener("unhandledrejection", onError, { capture: true });
    mount(
        <ProgressButton
            label="Upload"
            onClick={() =>
                new Promise<void>((_, reject) => {
                    fail = reject;
                })
            }
        />,
    );
    await userEvent.click(button);
    await expect.poll(filled).toBe("0");

    fail(new Error("No tea"));
    await expect.poll(filled).toBeUndefined();
    await expect.poll(() => onError.mock.calls.length).toBe(1);
    removeEventListener("unhandledrejection", onError, { capture: true });
});

test("work that is done at once shows no bar", async () => {
    const onClick = vi.fn(
        (_event: unknown, report: (value: number) => void) => {
            report(10);
        },
    );
    const { redraw } = mount(
        <ProgressButton label="Upload" onClick={onClick} />,
    );
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    await expect.poll(filled).toBeUndefined();

    redraw(<ProgressButton label="Upload" />);
    await userEvent.click(button);
    expect(filled()).toBeUndefined();
});

test("a report after the work is over does nothing", async () => {
    let report = (_: number): void => undefined;
    const { redraw } = mount(
        <ProgressButton
            label="Upload"
            onClick={(_event, tell) => {
                report = tell;

                return Promise.resolve();
            }}
        />,
    );
    await userEvent.click(button);
    await expect.poll(filled).toBe("100");
    act(() => {
        report(60);
    });
    expect(filled()).toBe("100");
    await expect.poll(filled).toBeUndefined();
    act(() => {
        report(70);
    });
    expect(filled()).toBeUndefined();

    redraw(
        <ProgressButton
            label="Upload"
            onClick={(_event, tell) => {
                report = tell;
            }}
        />,
    );
    await userEvent.click(button);
    act(() => {
        report(80);
    });
    expect(filled()).toBeUndefined();
});

test("an onClick that throws after a report takes the bar away", async () => {
    const onError = vi.fn((event: Event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
    });
    // The page reports it, as it does for a Button.
    addEventListener("error", onError, { capture: true });
    mount(
        <ProgressButton
            label="Upload"
            onClick={(_event, report) => {
                report(0);
                throw new Error("No tea");
            }}
        />,
    );
    await userEvent.click(button);
    await expect.poll(() => onError.mock.calls.length).toBe(1);
    await expect.poll(filled).toBeUndefined();
    removeEventListener("error", onError, { capture: true });
});

test("value makes it a bar for as long as there is one, and it submits no form", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const form = (value?: number) => (
        <form onSubmit={onSubmit}>
            <ProgressButton type="submit" value={value} progressLabel="Sent">
                Upload
            </ProgressButton>
        </form>
    );
    const { redraw } = mount(form(140));

    expect(filled()).toBe("100");
    expect(page.getByRole("progressbar", { name: "Sent" })).toBeInTheDocument();
    await userEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();

    redraw(form());
    expect(filled()).toBeUndefined();
    await userEvent.click(button);
    expect(onSubmit).toHaveBeenCalledOnce();
});

/** The tick in it, or `null`. */
const tick = (): Element | null =>
    button.element().querySelector("[data-slot=loading-button-done] svg");

test("a tick shows for a moment once the bar is gone, and not for work that is done at once", async () => {
    const { redraw } = mount(
        <ProgressButton label="Upload" onClick={() => Promise.resolve()} />,
    );
    await userEvent.click(button);
    await expect.poll(filled).toBe("100");
    expect(tick()).toBeNull();
    await expect.poll(tick).not.toBeNull();
    expect(filled()).toBeUndefined();
    await expect.poll(tick, { timeout: 3000 }).toBeNull();

    redraw(<ProgressButton label="Upload" onClick={() => undefined} />);
    await userEvent.click(button);
    expect(tick()).toBeNull();
});

test("the app shows the tick with done, and never while there is a bar", () => {
    const { redraw } = mount(
        <ProgressButton label="Upload" value={100} done />,
    );
    expect(tick()).toBeNull();

    redraw(<ProgressButton label="Upload" done />);
    expect(tick()).not.toBeNull();
});

test("the bar is as wide as progressWidth, in the middle of a narrower place", () => {
    draw(
        renderToStaticMarkup(
            <div style={{ width: 100, marginInline: 200, display: "grid" }}>
                <ProgressButton label="Up" value={40} progressWidth="300px" />
            </div>,
        ),
    );
    const track = host.querySelector<HTMLElement>("[data-slot=progress-button-track]")!;
    // The page sets it once the Button has been measured.
    track.style.transition = "none";
    track.dataset["running"] = "";
    const place = host.querySelector("div")!.getBoundingClientRect();
    const bar = host
        .querySelector("[role=progressbar]")!
        .getBoundingClientRect();

    expect(bar.width).toBe(300);
    expect(bar.x + bar.width / 2).toBeCloseTo(place.x + place.width / 2, 0);
});
