import { act, type ReactElement, type ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Marquee, type MarqueePropsType } from "../marquee.js";

/** Eight links of 110.3 pixels, so a round has a size with a fraction. */
const links = Array.from({ length: 8 }, (_, index) => (
    <a
        key={index}
        href="#top"
        style={{ width: 110.3, height: 20, display: "block" }}
    >
        {index}
    </a>
));

/** Mounts a page with one Marquee and the CSS of an app. */
async function drawn(page: ReactNode): Promise<HTMLElement> {
    const { host } = mount(page);
    await stylePage();
    // Time enough for the rounds to be counted again and again.
    await new Promise((done) => setTimeout(done, 400));

    return host.querySelector("[data-slot=marquee]") as HTMLElement;
}

/** Where every link stands, from the left or the top to the right or the bottom. */
function places(box: HTMLElement, isRow: boolean): readonly number[][] {
    return [...box.querySelectorAll("a")]
        .map((link) => link.getBoundingClientRect())
        .map((at) => (isRow ? [at.left, at.right] : [at.top, at.bottom]))
        .sort(([a = 0], [b = 0]) => a - b);
}

/** Stops the motion at a part of a round. */
function at(box: HTMLElement, part: number): void {
    const [run] = box.getAnimations({ subtree: true });
    const { duration } = (run as Animation).effect!.getTiming();
    run!.pause();
    run!.currentTime = (duration as number) * part;
}

const wide: readonly {
    name: string;
    around: (marquee: ReactElement) => ReactElement;
    width: number;
}[] = [
    {
        name: "a flex row beside a menu",
        around: (marquee) => (
            <div className="flex" style={{ width: 600 }}>
                <nav style={{ width: 100 }}>Menu</nav>
                <main className="flex-1">{marquee}</main>
            </div>
        ),
        width: 500,
    },
    {
        name: "a grid with no columns",
        around: (marquee) => (
            <div className="grid" style={{ width: 600 }}>
                <main>{marquee}</main>
            </div>
        ),
        width: 600,
    },
    {
        name: "a box as wide as its content",
        around: (marquee) => (
            <div className="flex" style={{ width: 600 }}>
                <div>{marquee}</div>
            </div>
        ),
        width: 600,
    },
];

test.each(wide)(
    "in $name it keeps the width it is given",
    async ({ around, width }) => {
        const box = await drawn(around(<Marquee>{links}</Marquee>));

        expect(box.getBoundingClientRect().width).toBe(width);
        expect(
            box.querySelectorAll("[data-slot=marquee-track]").length,
        ).toBeLessThan(4);
    },
);

test("a column with no height is as high as its content", async () => {
    const box = await drawn(<Marquee orientation="vertical">{links}</Marquee>);

    // Eight links of 20 pixels and the seven gaps between them.
    expect(box.getBoundingClientRect().height).toBe(8 * 20 + 7 * 16);
    expect(box.querySelectorAll("[data-slot=marquee-track]")).toHaveLength(2);
});

test.each(
    (["ltr", "rtl"] as const).flatMap((dir) =>
        (["horizontal", "vertical"] as const).flatMap((orientation) =>
            [false, true].flatMap((reverse) =>
                // Less than a round in the box, and several.
                [300, 1500].map((size) => ({
                    dir,
                    orientation,
                    reverse,
                    size,
                })),
            ),
        ),
    ),
)(
    "$size pixels of a $orientation one in $dir, reverse $reverse, stay full, and a round ends where it began",
    async ({ dir, orientation, reverse, size }) => {
        const isRow = orientation === "horizontal";
        const props: MarqueePropsType = { orientation, reverse };
        const box = await drawn(
            <div dir={dir}>
                <Marquee
                    {...props}
                    style={isRow ? { width: size } : { height: size }}
                >
                    {links}
                </Marquee>
            </div>,
        );
        const outer = box.getBoundingClientRect();
        const [start, end] = isRow
            ? [outer.left, outer.right]
            : [outer.top, outer.bottom];
        /** The links a reader sees. */
        const seen = () =>
            places(box, isRow).filter(
                ([from = 0, to = 0]) => to > start + 0.1 && from < end - 0.1,
            );

        at(box, 0);
        const first = seen();
        at(box, 0.999999);
        const last = seen();
        expect(last).toHaveLength(first.length);
        last.forEach(([from], index) => {
            expect(from).toBeCloseTo(first[index]?.[0] as number, 1);
        });

        for (const part of [0, 0.3, 0.7, 0.999999]) {
            at(box, part);
            let edge = start;
            for (const [from = 0, to = 0] of seen()) {
                // No hole is wider than the gap between two things.
                expect(from - edge).toBeLessThan(16.1);
                edge = to;
            }
            expect(end - edge).toBeLessThan(16.1);
        }
    },
);

test.each(["ltr", "rtl"] as const)(
    "for less motion the one round in a box read %s scrolls to its end",
    async (dir) => {
        const real = window.matchMedia.bind(window);
        const asked = vi
            .spyOn(window, "matchMedia")
            .mockImplementation((query) =>
                real(query.includes("reduced-motion") ? "all" : query),
            );
        const box = await drawn(
            <div dir={dir}>
                <Marquee style={{ width: 300 }}>{links}</Marquee>
            </div>,
        );
        asked.mockRestore();
        // The browser of the tests does not ask for less motion.
        box.style.overflowX = "auto";

        expect(box.querySelectorAll("a")).toHaveLength(8);
        expect(box.getAnimations({ subtree: true })).toEqual([]);
        expect(box.scrollWidth).toBe(Math.round(8 * 110.3 + 7 * 16));
        box.scrollTo(dir === "rtl" ? -5000 : 5000, 0);
        const end = box.querySelector("a:last-child")!.getBoundingClientRect();
        const outer = box.getBoundingClientRect();
        expect(
            Math.abs(
                dir === "rtl" ? end.left - outer.left : end.right - outer.right,
            ),
        ).toBeLessThan(1);

        // What has the focus stays in view: nothing moves it on.
        const at = box.scrollLeft;
        box.querySelector("a")?.dispatchEvent(
            new FocusEvent("focusout", { bubbles: true }),
        );
        expect(box.scrollLeft).toBe(at);
    },
);

test("the box is full again once the keys have left it", async () => {
    const box = await drawn(
        <>
            <Marquee style={{ width: 600 }}>{links}</Marquee>
            <button type="button">After</button>
        </>,
    );
    const after = box.nextElementSibling as HTMLElement;
    after.focus();
    await act(() => userEvent.tab({ shift: true }));
    expect(document.activeElement?.textContent).toBe("7");
    expect(box.scrollLeft).toBeGreaterThan(0);

    await act(() => userEvent.tab());
    expect(document.activeElement).toBe(after);
    expect(box.scrollLeft).toBe(0);
});

test("it rests while it is out of view", async () => {
    const box = await drawn(
        <div data-scroller style={{ height: 100, overflow: "auto" }}>
            <div style={{ height: 500 }} />
            <Marquee>{links}</Marquee>
        </div>,
    );
    const scroller = box.parentElement as HTMLElement;
    const state = () => box.getAnimations({ subtree: true })[0]?.playState;
    expect(state()).toBe("paused");

    scroller.scrollTop = 500;
    await vi.waitFor(() => {
        expect(state()).toBe("running");
    });
    scroller.scrollTop = 0;
    await vi.waitFor(() => {
        expect(state()).toBe("paused");
    });
});

test("a column cuts a long text short at the width of its box", async () => {
    const box = await drawn(
        <div style={{ width: 200, height: 200 }}>
            <Marquee orientation="vertical">
                <p>Short</p>
                <p className="truncate">
                    {"A long text that is cut. ".repeat(5)}
                </p>
            </Marquee>
        </div>,
    );

    expect(
        [...box.querySelectorAll("p")].map(
            (text) => text.getBoundingClientRect().width,
        ),
    ).toEqual(Array.from(box.querySelectorAll("p"), () => 200));
});

test.each(
    (["ltr", "rtl"] as const).flatMap((dir) =>
        (["horizontal", "vertical"] as const).flatMap((orientation) =>
            [false, true].map((reverse) => ({ dir, orientation, reverse })),
        ),
    ),
)(
    "the keys bring a link that has left a $orientation one in $dir, reverse $reverse, back into view",
    async ({ dir, orientation, reverse }) => {
        const box = await drawn(
            <div dir={dir}>
                <Marquee
                    orientation={orientation}
                    reverse={reverse}
                    style={
                        orientation === "horizontal"
                            ? { width: 300 }
                            : { height: 100 }
                    }
                >
                    {links}
                </Marquee>
            </div>,
        );
        // The first round is all but gone.
        at(box, reverse ? 0.1 : 0.9);
        await act(() => userEvent.tab());
        expect(document.activeElement).toBe(box);

        for (const name of ["0", "1", "2", "3", "4", "5", "6", "7"]) {
            await act(() => userEvent.tab());
            const link = document.activeElement as HTMLElement;
            expect(link.textContent).toBe(name);
            const place = link.getBoundingClientRect();
            const outer = box.getBoundingClientRect();
            expect(place.left).toBeGreaterThan(outer.left - 1);
            expect(place.right).toBeLessThan(outer.right + 1);
            expect(place.top).toBeGreaterThan(outer.top - 1);
            expect(place.bottom).toBeLessThan(outer.bottom + 1);
        }
    },
);

test("a link in view stays where it is when the keys go to it", async () => {
    const box = await drawn(<Marquee style={{ width: 600 }}>{links}</Marquee>);
    at(box, 0.05);
    const second = box.querySelectorAll("a")[1] as HTMLElement;
    box.querySelector("a")?.focus({ preventScroll: true });
    // The first one had left in part, so the round is at its start again.
    const before = second.getBoundingClientRect().left;
    await act(() => userEvent.tab());

    expect(document.activeElement).toBe(second);
    expect(second.getBoundingClientRect().left).toBe(before);
});

test("a press on a link that is cut off does not move it away", async () => {
    const box = await drawn(<Marquee style={{ width: 600 }}>{links}</Marquee>);
    at(box, 0.05);
    const link = box.querySelector("a") as HTMLElement;
    const before = link.getBoundingClientRect().left;
    expect(before).toBeLessThan(box.getBoundingClientRect().left);
    await act(() => userEvent.click(link, { position: { x: 80, y: 10 } }));

    expect(document.activeElement).toBe(link);
    expect(link.getBoundingClientRect().left).toBe(before);
});

test("a new speed or way goes on from where the content is", async () => {
    const view = (props: MarqueePropsType) => (
        <Marquee paused style={{ width: 600 }} {...props}>
            {links}
        </Marquee>
    );
    const { host, redraw } = mount(view({}));
    await stylePage();
    const box = host.querySelector("[data-slot=marquee]") as HTMLElement;
    await vi.waitFor(() => {
        expect(box.getAnimations({ subtree: true })).toHaveLength(1);
    });
    at(box, 0.25);
    const place = () => box.querySelector("a")!.getBoundingClientRect().left;
    const before = place();

    for (const props of [
        { speed: 80 },
        { speed: 80, reverse: true },
        { speed: 20, reverse: true },
        { speed: 20 },
        { speed: 0 },
        { speed: 0, reverse: true },
        { speed: 40 },
    ]) {
        redraw(view(props));
        await vi.waitFor(() => {
            expect(box.getAnimations({ subtree: true })).toHaveLength(1);
        });
        expect(place()).toBeCloseTo(before, 1);
    }
});

test("a page that turns to right to left keeps the box full", async () => {
    const view = (dir: "ltr" | "rtl") => (
        <div dir={dir}>
            <Marquee style={{ width: 600 }}>{links}</Marquee>
        </div>
    );
    const { host, redraw } = mount(view("ltr"));
    await stylePage();
    const box = host.querySelector("[data-slot=marquee]") as HTMLElement;
    const run = () => box.getAnimations({ subtree: true })[0];
    await vi.waitFor(() => {
        expect(run()).toBeDefined();
    });
    const before = run();
    redraw(view("rtl"));
    await vi.waitFor(() => {
        expect(run()).not.toBe(before);
    });

    at(box, 0.7);
    const outer = box.getBoundingClientRect();
    const seen = places(box, true).filter(
        ([from = 0, to = 0]) => to > outer.left && from < outer.right,
    );
    expect(seen[0]?.[0]).toBeLessThan(outer.left + 16.1);
    expect(seen.at(-1)?.[1]).toBeGreaterThan(outer.right - 16.1);
});
