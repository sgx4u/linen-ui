import { act } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { TextAnimate, type TextAnimatePropsType } from "../text-animate.js";

/** Mounts a text, and reads what is shown of it. */
function drawn(props: TextAnimatePropsType) {
    const { host } = mount(<TextAnimate {...props} />);
    const box = host.querySelector("[data-slot=text-animate]") as HTMLElement;

    return {
        read: box.firstElementChild?.textContent,
        shown: () => box.lastElementChild?.textContent,
        pieces: () => [
            ...box.querySelectorAll("[data-slot=text-animate-piece]"),
        ],
    };
}

test("a text comes in word by word", async () => {
    const { read, shown, pieces } = drawn({ text: "Make it yours", speed: 10 });

    expect(read).toBe("Make it yours");
    expect(shown()).toBe("Make it yours");
    expect(pieces()).toHaveLength(3);
    expect(getComputedStyle(pieces()[2] as Element).opacity).toBe("0");
    await vi.waitFor(() => {
        expect(getComputedStyle(pieces()[2] as Element).opacity).toBe("1");
    });
});

test.each(["type", "fade"] as const)(
    "with the effect %s several texts take turns, and the last one stays",
    async (effect) => {
        const { read, shown } = drawn({
            text: ["docs", "apps"],
            effect,
            by: "character",
            speed: 2,
            pause: 10,
            loop: false,
        });

        expect(read).toBe("docs, apps");
        expect(shown()).toBe("docs");
        await vi.waitFor(
            () => {
                expect(shown()).toBe("apps");
            },
            { timeout: 3000 },
        );
    },
);

test("the space bar stops texts that never end, and one that ends takes no focus", async () => {
    const { host, redraw } = mount(
        <TextAnimate text={["docs", "apps"]} speed={5} pause={1200} />,
    );
    const box = host.firstElementChild as HTMLElement;
    const shown = () => box.lastElementChild?.textContent;

    await act(() => userEvent.tab());
    expect(document.activeElement).toBe(box);
    await act(() => userEvent.keyboard(" "));
    expect(box.hasAttribute("data-paused")).toBe(true);
    const still = shown();
    await new Promise((resolve) => setTimeout(resolve, 2500));
    expect(shown()).toBe(still);

    await act(() => userEvent.keyboard(" "));
    await vi.waitFor(
        () => {
            expect(shown()).not.toBe(still);
        },
        { timeout: 3000 },
    );

    redraw(<TextAnimate text="docs" />);
    expect((host.firstElementChild as HTMLElement).tabIndex).toBe(-1);
});

test("a ref gets the text, and a list with no text shows nothing", () => {
    const ref = { current: null as HTMLSpanElement | null };
    const { shown, pieces } = drawn({ text: [], ref });

    expect(ref.current?.dataset["slot"]).toBe("text-animate");
    expect(shown()).toBe("");
    expect(pieces()).toHaveLength(0);
});

test("for a reader who wants less motion the text stands still", () => {
    const match = window.matchMedia.bind(window);
    const spy = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            match(query.includes("reduced-motion") ? "all" : query),
        );
    const { pieces } = drawn({ text: "Make it yours" });

    expect(pieces()[2]?.getAnimations()).toHaveLength(0);
    expect(getComputedStyle(pieces()[2] as Element).opacity).toBe("1");
    spy.mockRestore();
});

test("a text out of view waits to come in", async () => {
    const { host } = mount(
        <div style={{ paddingTop: "300vh" }}>
            <TextAnimate text="Far below" speed={1} />
        </div>,
    );
    const piece = host.querySelector("[data-slot=text-animate-piece]") as Element;

    // Long enough for the watcher to have told where it is.
    await new Promise((resolve) => setTimeout(resolve, 200));

    expect(getComputedStyle(piece).opacity).toBe("0");
    expect(piece.getAnimations()[0]?.playState).toBe("paused");
});

test("on paper a text shows as a whole, and it still comes in later", async () => {
    const { host } = mount(
        <div style={{ height: 100, overflow: "auto" }}>
            <div style={{ height: 500 }} />
            <TextAnimate text="Far below" speed={1} />
        </div>,
    );
    const pieces = [...host.querySelectorAll("[data-slot=text-animate-piece]")];
    const shown = () => pieces.map((one) => getComputedStyle(one).opacity);
    expect(shown()).toEqual(["0", "0"]);

    dispatchEvent(new Event("beforeprint"));
    expect(shown()).toEqual(["1", "1"]);

    (host.firstElementChild as HTMLElement).scrollTop = 500;
    await vi.waitFor(() => {
        expect(
            pieces.flatMap((one) =>
                one.getAnimations().map((run) => run.playState),
            ),
        ).toEqual(["running", "running"]);
    });
});

test("a typed text that goes back is whole on paper, and the next one follows", async () => {
    const { pieces, shown } = drawn({
        text: ["documents", "apps"],
        effect: "type",
        speed: 60,
        pause: 300,
        loop: false,
    });
    const visible = () =>
        pieces().filter((one) => getComputedStyle(one).opacity === "1").length;
    await vi.waitFor(
        () => {
            expect(visible()).toBe(9);
        },
        { interval: 10 },
    );
    await vi.waitFor(
        () => {
            expect(visible()).toBeLessThan(7);
        },
        { interval: 10 },
    );

    dispatchEvent(new Event("beforeprint"));
    expect(visible()).toBe(9);
    await vi.waitFor(() => {
        expect(shown()).toBe("apps");
    });
});

test.each([
    { page: "rtl", text: "ab", side: "0.08em" },
    { page: "ltr", text: "אב", side: "-0.08em" },
    { page: "rtl", text: "...", side: "-0.08em" },
] as const)(
    "in a page read $page the caret of $text stands where the text goes on",
    ({ page, text, side }) => {
        const { host } = mount(
            <div dir={page} style={{ fontSize: 100 }}>
                <TextAnimate text={text} effect="type" />
            </div>,
        );
        const carets = [
            ...host.querySelectorAll("[data-slot=text-animate-piece]"),
        ]
            .flatMap((piece) => piece.getAnimations())
            .flatMap((run) => (run.effect as KeyframeEffect).getKeyframes())
            .map((frame) => frame["boxShadow"])
            .filter((shadow) => shadow !== undefined);

        expect(carets.length).toBeGreaterThan(0);
        for (const caret of carets) {
            expect(String(caret).split(" ")).toContain(side);
        }
    },
);

test.each([
    { page: "rtl", text: "Next js", seen: "Next js" },
    { page: "rtl", text: "Next 15", seen: "Next 15" },
    { page: "rtl", text: "של 15", seen: "15 לש" },
    { page: "ltr", text: "שלו js", seen: "js ולש" },
] as const)(
    "in a page read $page every letter of $text stands in its place",
    async ({ page, text, seen }) => {
        const { host } = mount(
            <div dir={page}>
                <TextAnimate text={text} by="character" />
            </div>,
        );
        await stylePage();
        const words = [
            ...host.querySelectorAll("[aria-hidden] > span"),
        ] as HTMLElement[];
        const fromLeft = (items: readonly HTMLElement[]): HTMLElement[] =>
            [...items].sort((one, other) => one.offsetLeft - other.offsetLeft);

        expect(
            fromLeft(words)
                .map((word) =>
                    fromLeft([...word.children] as HTMLElement[])
                        .map((piece) => piece.textContent)
                        .join(""),
                )
                .join(" "),
        ).toBe(seen);
    },
);

/** Presses the space bar on an element, and says whether it was taken. */
function space(target: Element, repeat = false): boolean {
    const event = new KeyboardEvent("keydown", {
        key: " ",
        repeat,
        bubbles: true,
        cancelable: true,
    });
    act(() => {
        target.dispatchEvent(event);
    });

    return event.defaultPrevented;
}

test("the space bar is left alone when the caller takes it or nothing repeats", () => {
    const { host, redraw } = mount(
        <TextAnimate
            text={["docs", "apps"]}
            onKeyDown={(event) => {
                event.preventDefault();
            }}
        />,
    );
    const box = host.firstElementChild as HTMLElement;
    space(box);
    expect(box.hasAttribute("data-paused")).toBe(false);

    redraw(<TextAnimate text="docs" />);
    expect(space(host.firstElementChild as HTMLElement)).toBe(false);
});

test("a space bar that is held down stops the texts once", () => {
    const { host } = mount(<TextAnimate text={["docs", "apps"]} />);
    const box = host.firstElementChild as HTMLElement;
    space(box);

    // The page does not scroll by the repeats either.
    expect(space(box, true)).toBe(true);
    expect(box.hasAttribute("data-paused")).toBe(true);
});

test("the space bar does nothing while the app holds `paused`", () => {
    const texts = ["docs", "apps"];
    const { host, redraw } = mount(<TextAnimate text={texts} paused />);
    const box = host.firstElementChild as HTMLElement;
    expect(box.hasAttribute("aria-keyshortcuts")).toBe(false);

    // The page does not scroll by it either.
    expect(space(box)).toBe(true);
    redraw(<TextAnimate text={texts} paused={false} />);
    expect(box.hasAttribute("data-paused")).toBe(false);
    expect(box.getAttribute("aria-keyshortcuts")).toBe("Space");

    space(box);
    redraw(<TextAnimate text={texts} paused />);
    space(box);
    redraw(<TextAnimate text={texts} />);
    expect(box.hasAttribute("data-paused")).toBe(true);
});

test("a blank text is passed over, and with nothing else it is empty", async () => {
    const { shown } = drawn({ text: ["", "docs", " "], speed: 100, pause: 0 });
    expect(shown()).toBe("docs");

    expect(drawn({ text: [""] }).pieces()).toEqual([]);
});

test("the ref of the app is not called again by a new render", () => {
    const ref = vi.fn();
    const { redraw } = mount(<TextAnimate ref={ref} text="Docs" />);
    redraw(<TextAnimate ref={ref} text="Docs" title="Words" />);

    expect(ref).toHaveBeenCalledOnce();
});

test.each(["word", "character"] as const)(
    "a Chinese text that comes in by %s goes on in the next line",
    async (by) => {
        const { host } = mount(
            <p style={{ width: 200, fontSize: 24 }}>
                <TextAnimate
                    by={by}
                    text="用你自己的主题构建人们喜欢阅读的漂亮页面"
                />
            </p>,
        );
        await stylePage();

        expect(host.firstElementChild?.scrollWidth).toBe(200);
    },
);

test("texts that stop going round go on to the last one", async () => {
    const look = {
        text: ["docs", "apps", "blogs"],
        effect: "type",
        speed: 1,
        pause: 60,
    } as const;
    const { host, redraw } = mount(<TextAnimate {...look} />);
    const shown = () => host.firstElementChild?.lastElementChild?.textContent;
    for (const text of ["blogs", "docs"]) {
        await vi.waitFor(
            () => {
                expect(shown()).toBe(text);
            },
            { interval: 5 },
        );
    }

    redraw(<TextAnimate {...look} loop={false} />);
    await vi.waitFor(() => {
        expect(shown()).toBe("blogs");
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(shown()).toBe("blogs");
});
