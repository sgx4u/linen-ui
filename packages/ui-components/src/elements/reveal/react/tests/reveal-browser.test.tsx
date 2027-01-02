import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { act, createRef } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { mountPage } from "../../../../tests/react/mount-page.js";
import { Reveal } from "../reveal.js";

test("the content comes in once it is in view", async () => {
    const { host } = mount(
        <Reveal className="grid" duration={50}>
            Hello
        </Reveal>,
    );
    const box = host.querySelector("[data-slot=reveal]") as HTMLElement;
    expect(box.className).toBe("grid");
    expect(getComputedStyle(box).opacity).toBe("0");

    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("1");
    });
});

test("out of view it waits, and comes in when it is scrolled to", async () => {
    const { host } = mount(
        <div style={{ height: 100, overflow: "auto" }}>
            <div style={{ height: 500 }} />
            <Reveal once={false} duration={50}>
                Hello
            </Reveal>
        </div>,
    );
    const box = host.querySelector("[data-slot=reveal]") as HTMLElement;
    const scroller = host.firstElementChild as HTMLElement;
    expect(box.getAnimations()[0]?.playState).toBe("paused");

    scroller.scrollTop = 500;
    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("1");
    });

    scroller.scrollTop = 0;
    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("0");
    });
});

test("with stagger the children come in one after another", () => {
    const { host } = mount(
        <Reveal stagger={100} delay={20}>
            <i>1</i>
            <i>2</i>
        </Reveal>,
    );

    expect(
        [...host.querySelectorAll("i")].map(
            (part) => part.getAnimations()[0]?.effect?.getTiming().delay,
        ),
    ).toEqual([20, 120]);
});

test("with stagger the Nodes of a page come in one after another", async () => {
    const host = mountPage([
        "Reveal",
        { stagger: 100, duration: 50 },
        ["Text", { text: "One" }],
        ["Text", { text: "Two" }],
    ]);
    const words = ["One", "Two"].map((word) =>
        [...host.querySelectorAll("[data-slot=reveal] *")].find(
            (part) => part.textContent === word && part.checkVisibility(),
        ),
    ) as Element[];
    const waits = () => words.map((word) => getComputedStyle(word).opacity);

    expect(waits()).toEqual(["0", "0"]);
    expect(
        words.map((word) => word.getAnimations()[0]?.effect?.getTiming().delay),
    ).toEqual([0, 100]);
    await vi.waitFor(() => {
        expect(waits()).toEqual(["1", "1"]);
    });
});

test.each(["up", "down", "start", "end", "zoom", "blur", "fade"] as const)(
    "something small comes in with the effect %s in a box that clips",
    async (effect) => {
        const { host } = mount(
            <div style={{ overflow: "hidden", width: 20, height: 20 }}>
                <Reveal effect={effect} duration={50} style={{ height: 20 }}>
                    Hi
                </Reveal>
            </div>,
        );
        const box = host.querySelector("[data-slot=reveal]") as HTMLElement;
        expect(getComputedStyle(box).opacity).toBe("0");

        await vi.waitFor(() => {
            expect(getComputedStyle(box).opacity).toBe("1");
        });
    },
);

test("on paper everything shows, also what was not scrolled to", () => {
    const { host } = mount(
        <div style={{ paddingTop: "300vh" }}>
            <Reveal>Far below</Reveal>
            <Reveal stagger={100}>
                <p>Farther</p>
            </Reveal>
        </div>,
    );
    const parts = [
        ...host.querySelectorAll("[data-slot=reveal]:first-child, p"),
    ];
    const shown = () => parts.map((part) => getComputedStyle(part).opacity);
    expect(shown()).toEqual(["0", "0"]);

    dispatchEvent(new Event("beforeprint"));
    expect(shown()).toEqual(["1", "1"]);
});

/** How far a large Reveal is from its place before it comes in, in pixels. */
function offset(host: HTMLElement): number {
    const box = host.querySelector("[data-slot=reveal]") as HTMLElement;
    const { left } = box.getBoundingClientRect();
    box.getAnimations()[0]?.finish();

    return left - box.getBoundingClientRect().left;
}

test("the start of a page from right to left is on the right", () => {
    const { host } = mount(
        <div dir="rtl">
            <Reveal effect="start">Hello</Reveal>
        </div>,
    );

    expect(offset(host)).toBe(32);
});

test("what the page from the server shows stays as it is", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = renderToString(<Reveal>Hello</Reveal>);
    const root = await act(() => hydrateRoot(host, <Reveal>Hello</Reveal>));

    expect(host.firstElementChild?.getAnimations()).toEqual([]);

    act(() => {
        root.unmount();
    });
    host.remove();
});

test("one that shows from the start comes in again after it was away", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const page = (
        <>
            <Reveal once={false} duration={50}>
                Hello
            </Reveal>
            <div style={{ height: 5000 }} />
        </>
    );
    host.innerHTML = renderToString(page);
    const root = await act(() => hydrateRoot(host, page));
    const box = host.firstElementChild as HTMLElement;
    expect(getComputedStyle(box).opacity).toBe("1");

    scrollTo(0, 3000);
    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("0");
    });
    scrollTo(0, 0);
    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("1");
    });

    act(() => {
        root.unmount();
    });
    host.remove();
});

test("one that rests past the edge does not move itself in and out", async () => {
    const { host } = mount(
        <div style={{ paddingBottom: 5000 }}>
            <Reveal once={false} duration={50} style={{ height: 40 }}>
                Hello
            </Reveal>
        </div>,
    );
    const box = host.querySelector("[data-slot=reveal]") as HTMLElement;
    await vi.waitFor(() => {
        expect(getComputedStyle(box).opacity).toBe("1");
    });
    const play = vi.spyOn(Animation.prototype, "play");
    scrollBy(0, box.getBoundingClientRect().bottom + 16);
    await new Promise((done) => setTimeout(done, 400));

    expect(play.mock.calls.length).toBeLessThan(2);
    play.mockRestore();
    scrollTo(0, 0);
});

test("the ref is the box", () => {
    const ref = createRef<HTMLDivElement>();
    const { host } = mount(<Reveal ref={ref}>Hello</Reveal>);

    expect(ref.current).toBe(host.firstElementChild);
});

test("it does not move when the reader asks for reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    const { host } = mount(<Reveal>Hello</Reveal>);
    vi.restoreAllMocks();
    const box = host.firstElementChild as HTMLElement;

    expect(box.getAnimations()).toEqual([]);
    expect(getComputedStyle(box).opacity).toBe("1");
});

test("the end of a page from right to left is on the left", () => {
    const { host } = mount(
        <div dir="rtl">
            <Reveal effect="end">Hello</Reveal>
        </div>,
    );

    expect(offset(host)).toBe(-32);
});

test("a ref that stays the same is called once", () => {
    const ref = vi.fn();
    const { redraw } = mount(<Reveal ref={ref}>One</Reveal>);
    redraw(<Reveal ref={ref}>Two</Reveal>);

    expect(ref).toHaveBeenCalledOnce();
});
