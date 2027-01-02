import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { SmoothScroll, type SmoothScrollPropsType } from "../smooth-scroll.js";

/** One of 500 pixels of content in 100. */
const drawn = (props: SmoothScrollPropsType = {}) => (
    <SmoothScroll style={{ height: 100, overflow: "auto" }} {...props}>
        <div style={{ height: 500 }} />
    </SmoothScroll>
);

/** Turns the wheel over an element, and tells whether it was taken over. */
const turn = (element: Element): boolean =>
    !element.dispatchEvent(
        new WheelEvent("wheel", {
            bubbles: true,
            cancelable: true,
            deltaY: 100,
        }),
    );

test("it is a div with the Props and the ref of the app, and glides", async () => {
    const ref = { current: null };
    const { host } = mount(
        drawn({ ref, className: "h-48", "aria-label": "Log", role: "region" }),
    );
    const root = host.querySelector("[data-slot=smooth-scroll]") as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toContain("h-48");
    expect(root.getAttribute("aria-label")).toBe("Log");

    expect(turn(root)).toBe(true);
    await vi.waitFor(
        () => {
            expect(root.scrollTop).toBe(100);
        },
        { timeout: 3000 },
    );
});

test("with no momentum, and after it goes away, the browser scrolls", () => {
    const { host, redraw } = mount(drawn({ momentum: 0 }));
    const root = host.querySelector("[data-slot=smooth-scroll]") as HTMLElement;
    expect(turn(root)).toBe(false);

    redraw(drawn({ momentum: 0.2 }));
    expect(turn(root)).toBe(true);

    redraw(drawn({ orientation: "horizontal" }));
    expect(turn(root)).toBe(false);

    redraw(null);
    expect(turn(root)).toBe(false);
});

test("the ref of the app is not called again by a new render", () => {
    const ref = vi.fn();
    const { redraw } = mount(drawn({ ref }));
    redraw(drawn({ ref, title: "Log" }));

    expect(ref).toHaveBeenCalledOnce();
});

test("one with no momentum inside another leaves its wheel to the browser", () => {
    const page = (momentum: number) => (
        <SmoothScroll style={{ height: 100, overflow: "auto" }}>
            {drawn({ momentum, id: "inner" })}
            <p style={{ height: 500 }}>Around</p>
        </SmoothScroll>
    );
    const { host, redraw } = mount(page(0));
    const inner = host.querySelector("#inner") as HTMLElement;
    expect(turn(inner)).toBe(false);
    expect(turn(host.querySelector("p") as HTMLElement)).toBe(true);

    redraw(page(0.2));
    expect(turn(inner)).toBe(true);

    // The nearest one counts, so one in it still glides.
    redraw(<SmoothScroll momentum={0}>{drawn({ id: "inner" })}</SmoothScroll>);
    expect(turn(host.querySelector("#inner") as HTMLElement)).toBe(true);
});
