import { act, createRef, type CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { Marquee, type MarqueePropsType } from "../marquee.js";

beforeEach(async () => {
    const outside = document.createElement("div");
    outside.textContent = "Outside";
    outside.style.cssText = "position: fixed; inset-inline-end: 0; bottom: 0";
    const style = document.createElement("style");
    // The tests have no CSS of the classes.
    style.textContent = `
        [data-slot=marquee] { display: flex; width: 350px }
        [data-slot=marquee-track] { column-gap: var(--marquee-gap, normal) }
    `;
    document.body.append(outside, style);
    // The pointer starts away from the Marquee.
    await userEvent.hover(outside);

    return () => {
        outside.remove();
        style.remove();
    };
});

/** Mounts one of 100 pixels of content in a box of 350. */
function drawn(props: MarqueePropsType = {}) {
    const { host } = mount(
        <Marquee
            label="Tips"
            style={{ "--marquee-gap": "10px" } as CSSProperties}
            {...props}
        >
            <button type="button" style={{ width: 100, height: 20 }}>
                Read
            </button>
        </Marquee>,
    );
    const box = host.querySelector("[data-slot=marquee]") as HTMLElement;

    return {
        box,
        rounds: () => [...box.querySelectorAll("[data-slot=marquee-track]")],
        states: () => [
            ...new Set(
                box
                    .getAnimations({ subtree: true })
                    .map((run) => run.playState),
            ),
        ],
    };
}

test("the rounds fill the box, and only the first is read", async () => {
    const { box, rounds } = drawn();
    await vi.waitFor(() => {
        expect(rounds()).toHaveLength(5);
    });

    expect(box.role).toBe("group");
    expect(box.getAttribute("aria-label")).toBe("Tips");
    expect(
        rounds().map((round) => round.closest("[aria-hidden=true]") !== null),
    ).toEqual([false, true, true, true, true]);
    expect(
        [...box.querySelectorAll("button")].map(({ tabIndex }) => tabIndex),
    ).toEqual([0, -1, -1, -1, -1]);
});

test("a press on a round that follows works, and the focus does not go there", async () => {
    const onClick = vi.fn();
    const { host, redraw } = mount(
        <Marquee speed={0}>
            <button type="button" onClick={onClick}>
                Read
            </button>
        </Marquee>,
    );
    const copies = host.querySelector("[data-slot=marquee-copies]") as Element;
    await vi.waitFor(() => {
        expect(copies.hasAttribute("inert")).toBe(false);
    });

    await userEvent.click(copies.querySelector("button") as Element);
    expect(onClick).toHaveBeenCalledOnce();
    expect(copies.contains(document.activeElement)).toBe(false);

    // What comes later is no stop for the Tab key either.
    redraw(
        <Marquee speed={0}>
            <a href="#more">More</a>
        </Marquee>,
    );
    await vi.waitFor(() => {
        expect(copies.querySelector("a")?.tabIndex).toBe(-1);
    });
    expect(host.querySelector("a")?.tabIndex).toBe(0);
});

test("a server draws the round that follows out of reach", () => {
    expect(renderToString(<Marquee>Read</Marquee>)).toMatch(
        /data-slot="marquee-copies"[^>]* inert=""/u,
    );
});

test("it rests under the pointer and with the focus in it", async () => {
    const { box, states } = drawn();
    await vi.waitFor(() => {
        expect(states()).toEqual(["running"]);
    });
    const inside = box.querySelector("button") as HTMLElement;

    for (const [enter, leave] of [
        ["pointerenter", "pointerleave"],
        ["focusin", "focusout"],
    ] as const) {
        act(() => {
            inside.dispatchEvent(new Event(enter, { bubbles: true }));
        });
        expect(states()).toEqual(["paused"]);

        act(() => {
            inside.dispatchEvent(new Event(leave, { bubbles: true }));
        });
        expect(states()).toEqual(["running"]);
    }
});

test("it still rests when the pointer leaves while the focus is in it", async () => {
    const { box, states } = drawn();
    await vi.waitFor(() => {
        expect(states()).toEqual(["running"]);
    });
    const inside = box.querySelector("button") as HTMLElement;

    act(() => {
        for (const name of ["focusin", "pointerenter", "pointerleave"]) {
            inside.dispatchEvent(new Event(name, { bubbles: true }));
        }
    });

    expect(states()).toEqual(["paused"]);
});

test("paused keeps it still", async () => {
    const { rounds, states } = drawn({ paused: true });
    await vi.waitFor(() => {
        expect(rounds()).toHaveLength(5);
    });

    await vi.waitFor(() => {
        expect(states()).toEqual(["paused"]);
    });
});

test("the space bar stops it and lets it run on from there", async () => {
    const { box, states } = drawn();
    await vi.waitFor(() => {
        expect(states()).toEqual(["running"]);
    });
    const [run] = box.getAnimations({ subtree: true });

    await act(() => userEvent.tab());
    expect(document.activeElement).toBe(box);
    expect(states()).toEqual(["running"]);

    await act(() => userEvent.keyboard(" "));
    expect(states()).toEqual(["paused"]);
    expect(box.hasAttribute("data-paused")).toBe(true);

    await act(() => userEvent.keyboard(" "));
    expect(states()).toEqual(["running"]);
    expect(box.getAnimations({ subtree: true })).toContain(run);
});

/** Where each round goes from and to. */
function ends(box: HTMLElement): unknown[] {
    const [run] = box.getAnimations({ subtree: true });

    return (run?.effect as KeyframeEffect)
        .getKeyframes()
        .map((frame) => frame["translate"]);
}

test.each([
    { name: "a row", props: {}, dir: "ltr", to: ["0px 0px", "-110px"] },
    {
        name: "a reversed row",
        props: { reverse: true },
        dir: "ltr",
        to: ["-110px", "0px 0px"],
    },
    {
        name: "a row read right to left",
        props: {},
        dir: "rtl",
        to: ["0px 0px", "110px"],
    },
])("$name moves by one round and its gap", async ({ props, dir, to }) => {
    const { box } = drawn({ dir, ...props });

    await vi.waitFor(() => {
        const [from, end] = ends(box).map((one) => String(one));
        expect(from).toMatch(new RegExp(`^${to[0]!.split(" ")[0]!}`));
        expect(end).toMatch(new RegExp(`^${to[1]!.split(" ")[0]!}`));
    });
});

test("a column moves up by one round, with no gap when none is set", async () => {
    const ref = createRef<HTMLDivElement>();
    const { box, rounds } = drawn({
        ref,
        orientation: "vertical",
        style: { flexDirection: "column", height: 100 },
    });

    await vi.waitFor(() => {
        // Five rounds of 20 pixels fill the box, and one more leaves.
        expect(rounds()).toHaveLength(6);
        expect(ends(box)).toEqual(["0px", "0px -20px"]);
    });
    expect(ref.current).toBe(box);
});

test("content with no size does not move", async () => {
    const { host } = mount(<Marquee>{null}</Marquee>);
    const box = host.querySelector("[data-slot=marquee]") as HTMLElement;
    // Two frames are enough for the size to have been read.
    await new Promise((done) => requestAnimationFrame(done));
    await new Promise((done) => requestAnimationFrame(done));

    expect(box.querySelectorAll("[data-slot=marquee-track]")).toHaveLength(2);
    expect(box.getAnimations({ subtree: true })).toEqual([]);
});

test("it stands still, with one round, for less motion", async () => {
    const real = window.matchMedia.bind(window);
    const asked = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            real(query.includes("reduced-motion") ? "all" : query),
        );
    onTestFinished(() => {
        asked.mockRestore();
    });
    const { box, rounds } = drawn();

    await vi.waitFor(() => {
        expect(rounds()).toHaveLength(1);
    });
    expect(box.getAnimations({ subtree: true })).toEqual([]);
});

test("the space bar of a thing in it, or one you handle, does not stop it", async () => {
    const onKeyDown = vi.fn(
        (event: { key: string; preventDefault(): void }) => {
            if (event.key === " ") event.preventDefault();
        },
    );
    const { box } = drawn({ onKeyDown });

    await act(() => userEvent.tab());
    await act(() => userEvent.keyboard(" "));
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(box.hasAttribute("data-paused")).toBe(false);
});

test("only the space bar on the box itself stops it", async () => {
    const { box } = drawn();

    await act(() => userEvent.tab());
    await act(() => userEvent.keyboard("a"));
    expect(box.hasAttribute("data-paused")).toBe(false);
    await act(() => userEvent.tab());
    expect(document.activeElement?.textContent).toBe("Read");
    await act(() => userEvent.keyboard(" "));

    expect(box.hasAttribute("data-paused")).toBe(false);
});

test("a space bar that is held stops it once, and does not scroll the page", () => {
    const { box } = drawn();
    /** Presses the space bar, and tells whether the page was kept from scrolling. */
    const space = (repeat: boolean): boolean => {
        const event = new KeyboardEvent("keydown", {
            key: " ",
            repeat,
            bubbles: true,
            cancelable: true,
        });
        act(() => {
            box.dispatchEvent(event);
        });

        return event.defaultPrevented;
    };

    expect([false, true].map(space)).toEqual([true, true]);
    expect(box.hasAttribute("data-paused")).toBe(true);
});

test("a new size of the box lets it go on from where it was", async () => {
    const { box, states } = drawn({ paused: true });
    await vi.waitFor(() => {
        expect(states()).toEqual(["paused"]);
    });
    const [before] = box.getAnimations({ subtree: true });
    // Half a round: 110 pixels at 40 a second.
    before!.currentTime = 1375;

    box.style.width = "360px";

    await vi.waitFor(() => {
        const [after] = box.getAnimations({ subtree: true });
        expect(after).not.toBe(before);
        expect(after?.currentTime).toBeCloseTo(1375);
    });
    expect(before!.playState).toBe("idle");
});

test("it goes on resting under the pointer when its Props change", async () => {
    const view = (speed: number) => (
        <Marquee label="Tips" speed={speed}>
            <button type="button" style={{ width: 100, height: 20 }}>
                Read
            </button>
        </Marquee>
    );
    const { host, redraw } = mount(view(20));
    const box = host.querySelector("[data-slot=marquee]") as HTMLElement;
    const states = () =>
        box.getAnimations({ subtree: true }).map((run) => run.playState);
    await vi.waitFor(() => {
        expect(states()).toContain("running");
    });
    box.dispatchEvent(new PointerEvent("pointerenter"));
    expect(new Set(states())).toEqual(new Set(["paused"]));

    redraw(view(40));
    await vi.waitFor(() => {
        expect(states()).not.toEqual([]);
    });
    expect(new Set(states())).toEqual(new Set(["paused"]));

    // With no speed it stands still.
    redraw(view(0));
    box.dispatchEvent(new PointerEvent("pointerleave"));
    await vi.waitFor(() => {
        expect(states()).toEqual(["paused"]);
    });

    // And it moves again with one.
    redraw(view(20));
    await vi.waitFor(() => {
        expect(states()).toEqual(["running"]);
    });
});

test("a ref is given once while it is drawn again", () => {
    const ref = vi.fn();
    const { redraw } = mount(<Marquee ref={ref}>One</Marquee>);
    redraw(<Marquee ref={ref}>Two</Marquee>);

    expect(ref).toHaveBeenCalledOnce();
});
