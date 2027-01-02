import { act } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { AutoScroller, type AutoScrollerPropsType } from "../auto-scroller.js";

/** Mounts one of `height` pixels of content in a region of 100. */
function drawn(props: Partial<AutoScrollerPropsType> = {}, height = 500) {
    const { host } = mount(
        <AutoScroller
            label="Log"
            height={100}
            // The tests have no CSS of the classes.
            style={{ overflowY: "auto" }}
            {...props}
        >
            <div style={{ height }} />
        </AutoScroller>,
    );

    return {
        region: host.querySelector("[role=region]") as HTMLElement,
        button: host.querySelector("button") as HTMLElement,
        content: host.querySelector("[role=region] > div") as HTMLElement,
    };
}

/** The pixels of content below what `region` shows. */
const below = (region: HTMLElement): number =>
    region.scrollHeight - region.clientHeight - region.scrollTop;

/** Waits until the browser has drawn, and told its observers. */
const twoFrames = (): Promise<void> =>
    act(
        () =>
            new Promise<void>((resolve) => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        resolve();
                    });
                });
            }),
    );

test("it stays at the end as content arrives, and shows no button there", async () => {
    const ref = { current: null };
    const { region, button, content } = drawn({ ref });
    expect(ref.current).toBe(region);
    expect(below(region)).toBe(0);
    expect(button.className).toContain("invisible");

    content.style.height = "900px";

    await vi.waitFor(() => {
        expect(region.scrollTop).toBe(800);
    });
    expect(button.className).toContain("invisible");
});

test("away from the end a button goes back there", async () => {
    const onEndChange = vi.fn();
    const { region, button } = drawn({ onEndChange, buttonLabel: "Newest" });
    expect(onEndChange).not.toHaveBeenCalled();

    region.scrollTo({ top: 0, behavior: "instant" });
    await vi.waitFor(() => {
        expect(button.className).not.toContain("invisible");
    });
    expect(button.getAttribute("aria-label")).toBe("Newest");
    expect(onEndChange.mock.calls).toEqual([[false]]);

    button.focus();
    act(() => {
        button.click();
    });

    expect(document.activeElement).toBe(region);
    await vi.waitFor(() => {
        expect(below(region)).toBe(0);
        expect(onEndChange.mock.calls).toEqual([[false], [true]]);
    });
});

test("a page too busy to draw between two scrolls still knows it is at the end", async () => {
    const onEndChange = vi.fn();
    const { region, button } = drawn({ onEndChange });
    // Nothing is drawn before this is over.
    await act(async () => {
        for (const top of [200, 100, 400]) {
            const moved = new Promise((resolve) => {
                region.addEventListener("scroll", resolve, { once: true });
            });
            region.scrollTo({ top, behavior: "instant" });
            await moved;
        }
    });

    expect(below(region)).toBe(0);
    expect(button.className).toContain("invisible");
    expect(onEndChange.mock.calls).toEqual([[false], [true]]);
});

test("the way back is no glide with reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    const { region, button } = drawn({ follow: false });
    await vi.waitFor(() => {
        expect(button.className).not.toContain("invisible");
    });

    act(() => {
        button.click();
    });

    expect(below(region)).toBe(0);
});

test("it tells each time the end is reached", async () => {
    const onEndReached = vi.fn();
    const { region } = drawn({ follow: false, onEndReached });
    await twoFrames();
    expect(onEndReached).not.toHaveBeenCalled();

    region.scrollTo({ top: 200, behavior: "instant" });
    await twoFrames();
    expect(onEndReached).not.toHaveBeenCalled();

    for (const times of [1, 2]) {
        region.scrollTo({ top: 400, behavior: "instant" });
        await vi.waitFor(() => {
            expect(onEndReached).toHaveBeenCalledTimes(times);
        });
        region.scrollTo({ top: 0, behavior: "instant" });
        await twoFrames();
    }
    expect(onEndReached).toHaveBeenCalledTimes(2);
});

test("content that fits is at its end at once", async () => {
    const onEndReached = vi.fn();
    drawn({ follow: false, onEndReached }, 40);

    await vi.waitFor(() => {
        expect(onEndReached).toHaveBeenCalledTimes(1);
    });
});

test.each([
    { height: 500, times: 0 },
    { height: 40, times: 1 },
])(
    "a hidden one of $height pixels waits until it is shown",
    async ({ height, times }) => {
        const onEndReached = vi.fn();
        const style = { overflowY: "auto", display: "none" } as const;
        const { region } = drawn(
            { follow: false, onEndReached, style },
            height,
        );
        await twoFrames();
        expect(onEndReached).not.toHaveBeenCalled();

        region.style.display = "block";
        await twoFrames();
        await twoFrames();

        expect(onEndReached).toHaveBeenCalledTimes(times);
    },
);

test.each([
    { props: {}, padding: "pe-3" },
    { props: { scrollbarGap: "xs" }, padding: "pe-1" },
    { props: { scrollbarGap: "xl" }, padding: "pe-6" },
    { props: { className: "p-4" }, padding: "p-4" },
    { props: { className: "pe-0" }, padding: "pe-0" },
] as const)("the padding is $padding with $props", ({ props, padding }) => {
    expect(
        [...drawn(props).region.classList].filter((name) => /^pe?-/.test(name)),
    ).toEqual([padding]);
});

test("a ref function runs once, however often it is drawn", () => {
    const ref = vi.fn();
    const { host, redraw } = mount(
        <AutoScroller label="Log" ref={ref}>
            One
        </AutoScroller>,
    );
    redraw(
        <AutoScroller label="Log" ref={ref}>
            Two
        </AutoScroller>,
    );

    expect(ref).toHaveBeenCalledExactlyOnceWith(
        host.querySelector("[role=region]"),
    );
});

test("beside something taller the button stays over the end of the region", async () => {
    const { host } = mount(
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
            <AutoScroller label="Log" height={200} follow={false}>
                <div style={{ height: 900 }} />
            </AutoScroller>
            <div style={{ height: 500 }} />
        </div>,
    );
    await stylePage();
    const region = host.querySelector("[role=region]") as HTMLElement;
    const button = host.querySelector("button") as HTMLElement;

    expect(region.offsetHeight).toBe(200);
    // Its place, wherever a transition has it now.
    expect(button.offsetTop + button.offsetHeight).toBe(200 - 12);
});
