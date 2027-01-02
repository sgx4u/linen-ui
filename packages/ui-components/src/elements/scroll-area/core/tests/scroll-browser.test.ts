import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
    watchOverflowEdges,
    followScrollEnd,
    passWheelOn,
    scrollAcrossByWheel,
    type OverflowEdgesType,
} from "../scroll.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

/** Makes the markup the body and returns its first element. */
function put(html: string): HTMLElement {
    document.body.innerHTML = html;

    return document.body.firstElementChild as HTMLElement;
}

/** Sends a keydown and returns it, to read whether it was prevented. */
const key = (target: EventTarget, init: KeyboardEventInit): KeyboardEvent => {
    const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        ...init,
    });
    target.dispatchEvent(event);

    return event;
};

test("followScrollEnd stays at the end until the person scrolls up", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    /** Appends 100 pixels of content to the region. */
    const grow = () =>
        region.insertAdjacentHTML(
            "beforeend",
            '<div style="height:100px"></div>',
        );
    const stop = followScrollEnd(region);
    expect(region.scrollTop).toBe(200);

    grow();
    await expect.poll(() => region.scrollTop).toBe(300);

    region.scrollTop = 100;
    region.dispatchEvent(new Event("scroll"));
    grow();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(region.scrollTop).toBe(100);

    region.scrollTop = 400;
    region.dispatchEvent(new Event("scroll"));
    grow();
    await expect.poll(() => region.scrollTop).toBe(500);

    stop();
    // News while the region is at its end would start following again.
    region.append("");
    await new Promise((resolve) => setTimeout(resolve, 50));
    grow();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(region.scrollTop).toBe(500);
});

test("text that grows a line is followed, and the children are not watched anew", async () => {
    const region = put('<div style="height:40px;overflow:auto;width:200px"><p>A</p></div>');
    const stop = followScrollEnd(region);
    const observe = vi.spyOn(ResizeObserver.prototype, "observe");
    const text = region.firstElementChild?.firstChild as Text;

    text.data = "word ".repeat(200);
    await expect
        .poll(() => region.scrollTop)
        .toBe(region.scrollHeight - region.clientHeight);
    expect(region.scrollTop).toBeGreaterThan(0);
    expect(observe).not.toHaveBeenCalled();

    const unobserve = vi.spyOn(ResizeObserver.prototype, "unobserve");
    const line = document.createElement("p");
    region.append("more", line);
    await expect.poll(() => observe.mock.calls).toEqual([[line]]);
    region.lastChild?.previousSibling?.remove();
    line.remove();
    await expect.poll(() => unobserve.mock.calls).toEqual([[line]]);
    stop();
});

test("followScrollEnd does not take content that moves the end away for a scroll", () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);
    (region.firstElementChild as HTMLElement).style.height = "600px";
    region.dispatchEvent(new Event("scroll"));

    return expect
        .poll(() => region.scrollTop)
        .toBe(500)
        .then(stop);
});

test("followScrollEnd follows a log that drops its oldest lines", async () => {
    const line = '<div style="height:20px"></div>';
    const region = put(
        `<div style="height:100px;overflow:auto;overflow-anchor:auto">${line.repeat(20)}</div>`,
    );
    const stop = followScrollEnd(region);
    /** Lets the browser draw, which is when it holds what is read in place. */
    const drawn = () => new Promise((resolve) => setTimeout(resolve, 50));

    for (let count = 0; count < 5; count++) {
        region.insertAdjacentHTML("beforeend", line);
        region.firstElementChild?.remove();
        await drawn();
        expect(region.scrollTop).toBe(300);
    }

    region.scrollTop = 200;
    await drawn();
    expect(region.style.overflowAnchor).toBe("auto");
    region.scrollTop = 300;
    await drawn();
    expect(region.style.overflowAnchor).toBe("none");
    stop();
    expect(region.style.overflowAnchor).toBe("auto");
});

test("watchOverflowEdges tells the edges that hide content, once a change", async () => {
    const region = put('<div style="height:100px;width:100px;overflow:auto"><div style="height:300px;width:300px"></div></div>');
    const seen: OverflowEdgesType[] = [];
    const stop = watchOverflowEdges({
        region,
        onChange: (edges) => seen.push(edges),
    });
    expect(seen).toEqual([
        { top: false, right: true, bottom: true, left: false },
    ]);

    region.dispatchEvent(new Event("scroll"));
    expect(seen).toHaveLength(1);

    region.scrollTo(50, 1000);
    await expect
        .poll(() => seen.at(-1))
        .toEqual({ top: true, right: true, bottom: false, left: true });

    stop();
    region.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(seen.at(-1)?.top).toBe(true);
});

test("what grows deep in a child of a fixed size is new content, for both", async () => {
    const region = put('<div style="height:100px;width:100px;overflow:auto"><div style="height:100%"><table><tbody><tr><td>A</td></tr></tbody></table><details><summary>B</summary><p style="height:200px"></p></details></div></div>');
    let edges: OverflowEdgesType | undefined;
    const stops = [
        watchOverflowEdges({ region, onChange: (next) => (edges = next) }),
        followScrollEnd(region),
    ];
    expect(edges).toMatchObject({ right: false, top: false });

    (region.querySelector("table") as HTMLElement).style.width = "300px";
    await expect.poll(() => edges?.right).toBe(true);
    (region.querySelector("details") as HTMLDetailsElement).open = true;
    await expect.poll(() => region.scrollTop).toBeGreaterThan(100);
    await expect.poll(() => edges?.top).toBe(true);
    for (const stop of stops) stop();
});

test("a picture that loads in a link is new content, for both", async () => {
    const region = put('<div style="height:100px;overflow:auto"><p>A</p><a href="#"></a></div>');
    const bottoms: boolean[] = [];
    const stops = [
        watchOverflowEdges({
            region,
            onChange: ({ bottom }) => bottoms.push(bottom),
        }),
    ];
    const picture = new Image();
    region.querySelector("a")?.append(picture);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(bottoms).toEqual([false]);

    /** Loads a drawing of the height given. */
    const load = (height: number) =>
        (picture.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="${String(height)}"/>`);
    load(300);
    await expect.poll(() => bottoms).toEqual([false, true]);

    stops.push(followScrollEnd(region));
    load(600);
    await expect.poll(() => region.scrollTop).toBeGreaterThan(500);
    expect(bottoms.at(-1)).toBe(false);
    for (const stop of stops) stop();
});

test("lines slotted into a region of a component are followed", async () => {
    const host = put("<section></section>");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = '<div style="height:100px;overflow:auto"><slot></slot></div>';
    const region = root.firstElementChild as HTMLElement;
    const stop = followScrollEnd(region);
    // The first look at the sizes is over, so only the new line is seen.
    await new Promise((resolve) => setTimeout(resolve, 50));
    host.innerHTML = '<div style="height:300px"></div>';
    await expect.poll(() => region.scrollTop).toBe(200);
    stop();
});

test("End follows again while more content arrives than the scroll to it covers", async () => {
    const region = put('<div tabindex="0" style="height:100px;overflow:auto"><div style="height:3000px"></div></div>');
    const stop = followScrollEnd(region);
    region.focus();
    region.scrollTop = 0;
    await new Promise((resolve) => setTimeout(resolve, 50));
    const arriving = setInterval(() => {
        region.insertAdjacentHTML(
            "beforeend",
            '<div style="height:20px"></div>',
        );
    }, 20);

    try {
        await userEvent.keyboard("{End}");
        await new Promise((resolve) => setTimeout(resolve, 1000));
        expect(
            region.scrollHeight - region.clientHeight - region.scrollTop,
        ).toBeLessThanOrEqual(20);
    } finally {
        clearInterval(arriving);
        stop();
    }
});

test.each([
    ["column-reverse", "ltr", "top", "bottom"],
    ["row-reverse", "ltr", "left", "right"],
    ["row-reverse", "rtl", "right", "left"],
] as const)(
    "watchOverflowEdges reads a %s region, %s, from where it starts",
    (direction, dir, hidden, other) => {
        const region = put(
            `<div dir="${dir}" style="display:flex;flex-direction:${direction};height:100px;width:100px;overflow:auto"><div style="flex:none;height:300px;width:300px"></div></div>`,
        );
        let edges: OverflowEdgesType | undefined;
        const read = () => {
            watchOverflowEdges({
                region,
                onChange: (next) => (edges = next),
            })();

            return edges;
        };
        expect(read()).toMatchObject({ [hidden]: true, [other]: false });

        for (const far of [-1000, 1000]) region.scrollBy(far, far);
        if (hidden === "top" || hidden === "left")
            region.scrollBy(-1000, -1000);
        expect(read()).toMatchObject({ [hidden]: false, [other]: true });
    },
);

test("watchOverflowEdges reads a right-to-left region from its right", () => {
    const region = put('<div dir="rtl" style="height:100px;width:100px;overflow:auto"><div style="height:10px;width:300px"></div></div>');
    let edges: OverflowEdgesType | undefined;
    watchOverflowEdges({ region, onChange: (next) => (edges = next) })();

    expect(edges).toMatchObject({ left: true, right: false });
});

test("a scroll to the end reaches where the end was when it began", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const region = put('<div style="height:100px;overflow:auto"><div style="height:3100px"></div></div>');
    const stop = followScrollEnd(region);
    /** Appends content of this height, below what is shown. */
    const grow = (height: number) =>
        region.insertAdjacentHTML(
            "beforeend",
            `<div style="height:${String(height)}px"></div>`,
        );
    /** Moves the region as one step of a scroll. */
    const moveTo = (top: number) => {
        region.scrollTop = top;
        region.dispatchEvent(new Event("scroll"));
    };
    const isFollowing = () => region.style.overflowAnchor === "none";

    try {
        moveTo(0);
        expect(isFollowing()).toBe(false);
        vi.advanceTimersByTime(500);

        // The browser glides to 3000, the end when the key was pressed, and
        // more arrives before the first step and between the steps.
        key(region, { key: "End" });
        for (const top of [800, 1600, 2400, 3000]) {
            grow(100);
            vi.advanceTimersByTime(80);
            expect(isFollowing()).toBe(false);
            moveTo(top);
        }
        expect(isFollowing()).toBe(true);

        // A scroll that starts later has the end of its own start to reach.
        moveTo(1000);
        vi.advanceTimersByTime(500);
        grow(1000);
        moveTo(3400);
        expect(isFollowing()).toBe(false);
        moveTo(4400);
        expect(isFollowing()).toBe(true);
    } finally {
        stop();
        vi.useRealTimers();
    }
});

test.each(["wheel", "touchmove", "keydown"])(
    "a %s holds following back until it has moved the region",
    async (type) => {
        const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
        const stop = followScrollEnd(region);
        region.dispatchEvent(new Event(type));
        region.insertAdjacentHTML(
            "beforeend",
            '<div style="height:100px"></div>',
        );
        await new Promise((resolve) => setTimeout(resolve, 50));
        expect(region.scrollTop).toBe(200);
        await expect.poll(() => region.scrollTop).toBe(300);
        stop();
    },
);

test("content that arrives before the browser tells of a move up does not undo the move", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);
    await new Promise((resolve) => setTimeout(resolve, 50));
    region.scrollTop = 100;
    region.insertAdjacentHTML("beforeend", '<div style="height:100px"></div>');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(region.scrollTop).toBe(100);
    stop();
});

test("a region that is no longer watched reports nothing, however it changes", async () => {
    const region = put('<div style="height:100px;overflow:auto"><img alt=""></div>');
    const onChange = vi.fn();
    const stop = watchOverflowEdges({ region, onChange });
    await new Promise((resolve) => setTimeout(resolve, 50));
    stop();
    onChange.mockClear();

    region.style.height = "50px";
    region.insertAdjacentHTML("beforeend", '<div style="height:300px"></div>');
    region.firstElementChild?.dispatchEvent(new Event("load"));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChange).not.toHaveBeenCalled();
});

test("a region that is no flex box starts at its top, whatever its flex direction", () => {
    const region = put('<div style="flex-direction:column-reverse;height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const onChange = vi.fn();
    watchOverflowEdges({ region, onChange })();
    expect(onChange.mock.calls[0]?.[0]).toMatchObject({
        top: false,
        bottom: true,
    });
});

test("a small move up stops following, and one back near the end starts it", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);
    /** Scrolls as the person does, and appends 10 pixels of content. */
    const scrollThenGrow = async (top: number) => {
        region.scrollTop = top;
        region.dispatchEvent(new Event("scroll"));
        region.insertAdjacentHTML(
            "beforeend",
            '<div style="height:10px"></div>',
        );
        await new Promise((resolve) => setTimeout(resolve, 50));

        return region.scrollTop;
    };

    expect(await scrollThenGrow(195)).toBe(195);
    expect(await scrollThenGrow(180)).toBe(180);
    // 220 is the end, and 200 is within 24 pixels of it.
    expect(await scrollThenGrow(200)).toBe(230);
    stop();
});

test("watchOverflowEdges hears a scroll, new content and text that grows, each by itself", async () => {
    const region = put('<div style="height:100px;width:100px;overflow:auto"><div style="height:50px;overflow:hidden"><b>a</b></div></div>');
    let edges: OverflowEdgesType | undefined;
    const stop = watchOverflowEdges({
        region,
        onChange: (next) => (edges = next),
    });
    expect(edges?.bottom).toBe(false);

    region.insertAdjacentHTML("beforeend", '<div style="height:100px"></div>');
    await expect.poll(() => edges?.bottom).toBe(true);
    // The first look at the new child is over, so only the scroll is news.
    await new Promise((resolve) => setTimeout(resolve, 50));
    region.scrollTop = 50;
    await expect.poll(() => edges?.top).toBe(true);
    stop();

    const plain = put('<div style="height:40px;width:100px;overflow:auto">a</div>');
    const stopPlain = watchOverflowEdges({
        region: plain,
        onChange: (next) => (edges = next),
    });
    expect(edges?.bottom).toBe(false);
    (plain.firstChild as Text).data = "word ".repeat(100);
    await expect.poll(() => edges?.bottom).toBe(true);
    stopPlain();
});

test("a region that is cleared is followed again", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);
    region.scrollTop = 0;
    region.dispatchEvent(new Event("scroll"));
    region.replaceChildren();
    await new Promise((resolve) => setTimeout(resolve, 50));

    region.innerHTML = '<div style="height:250px"></div>';
    await expect.poll(() => region.scrollTop).toBe(150);
    stop();
});

test("a region that is hidden for a while keeps the place of the person", async () => {
    const around = put('<div><div style="height:100px;overflow:auto"><div style="height:1000px"></div></div></div>');
    const region = around.firstElementChild as HTMLElement;
    const stop = followScrollEnd(region);
    region.scrollTop = 300;
    region.dispatchEvent(new Event("scroll"));
    for (const display of ["none", "block"]) {
        around.style.display = display;
        await new Promise((resolve) => setTimeout(resolve, 50));
    }
    expect(region.scrollTop).toBe(300);
    stop();
});

test.each(["{PageUp}"])(
    "%s leaves the end while content streams in",
    async (press) => {
        const region = put('<div tabindex="0" style="height:200px;overflow:auto"><div style="height:3000px"></div></div>');
        const stop = followScrollEnd(region);
        const from = region.scrollTop;
        const stream = setInterval(() => {
            region.insertAdjacentHTML(
                "beforeend",
                '<div style="height:5px"></div>',
            );
        }, 8);

        region.focus();
        await userEvent.keyboard(press);
        await new Promise((resolve) => setTimeout(resolve, 400));
        clearInterval(stream);
        stop();

        expect(region.scrollTop).toBeLessThan(from);
    },
);

test("a wheel that moves nothing holds following back only for a moment", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);

    region.dispatchEvent(new WheelEvent("wheel", { deltaY: -1 }));
    region.dispatchEvent(new WheelEvent("wheel", { deltaY: -1 }));
    region.insertAdjacentHTML("beforeend", '<div style="height:100px"></div>');
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(region.scrollTop).toBe(200);
    await expect.poll(() => region.scrollTop).toBe(300);

    region.dispatchEvent(new WheelEvent("wheel", { deltaY: -1 }));
    region.insertAdjacentHTML("beforeend", '<div style="height:100px"></div>');
    stop();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(region.scrollTop).toBe(300);
});

test("a script scrolls a smooth region away from the end while content arrives", async () => {
    const region = put('<div style="height:100px;overflow:auto;scroll-behavior:smooth"><div style="height:600px"></div></div>');
    const stop = followScrollEnd(region);
    const stream = setInterval(() => {
        region.insertAdjacentHTML(
            "beforeend",
            '<div style="height:10px"></div>',
        );
    }, 20);

    try {
        await new Promise((resolve) => setTimeout(resolve, 100));
        region.scrollBy({ top: -160 });
        const left = region.scrollTop;
        await new Promise((resolve) => setTimeout(resolve, 200));
        expect(region.scrollTop).toBe(left);
        // Not following, the region is smooth again as the page styled it.
        expect(region.style.scrollBehavior).toBe("smooth");
    } finally {
        clearInterval(stream);
        stop();
    }
});

test("a region that is no longer followed is left as the page styled it", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div style="height:300px"></div></div>');
    const stop = followScrollEnd(region);
    region.dispatchEvent(new Event("keydown"));
    stop();

    // At the end, where a region that is followed starts to follow.
    region.dispatchEvent(new Event("wheel"));
    region.scrollTop = 150;
    region.dispatchEvent(new Event("scroll"));
    region.scrollTop = 200;
    region.dispatchEvent(new Event("scroll"));
    region.append("");
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(region.style.overflowAnchor).toBe("");
    expect(region.style.scrollBehavior).toBe("");
});

test("a size that the page around changes is read, of the region and of a child", async () => {
    const around = put(
        // A scrollbar that takes room would change the size of the child too.
        '<div style="height:200px"><div style="height:100%;overflow:auto;scrollbar-width:none"><div style="height:var(--child, 150px)"></div></div></div>',
    );
    const region = around.firstElementChild as HTMLElement;
    let edges: OverflowEdgesType | undefined;
    const stop = watchOverflowEdges({
        region,
        onChange: (next) => (edges = next),
    });
    expect(edges?.bottom).toBe(false);

    // The first look at the sizes is over, so only the change is news.
    await new Promise((resolve) => setTimeout(resolve, 50));
    around.style.height = "100px";
    await expect.poll(() => edges?.bottom).toBe(true);
    around.style.setProperty("--child", "50px");
    await expect.poll(() => edges?.bottom).toBe(false);
    stop();
});

/** Sends a wheel turn and returns whether the region took it. */
const wheel = (target: EventTarget, init: WheelEventInit): boolean =>
    !target.dispatchEvent(
        new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init }),
    );

/** Puts a row of 100 pixels that hides 200 more. */
const putRow = (attributes = "", inside = ""): HTMLElement =>
    put(
        `<div ${attributes} style="width:100px;height:50px;overflow:auto hidden"><div style="width:300px;height:20px">${inside}</div></div>`,
    );

test("an upright wheel moves a row sideways, and leaves the page at the ends", async () => {
    const region = putRow();
    const stop = scrollAcrossByWheel({ region, pageAtEnd: true });

    expect(wheel(region, { deltaY: -50 })).toBe(false);
    expect(wheel(region, { deltaY: 50 })).toBe(true);
    // A second turn in the same glide adds to the first.
    expect(wheel(region, { deltaY: 50 })).toBe(true);
    expect(region.scrollLeft).toBeLessThan(100);
    await vi.waitFor(() => {
        expect(region.scrollLeft).toBe(100);
    });

    expect(wheel(region, { deltaY: 9, deltaMode: 1 })).toBe(true);
    await vi.waitFor(() => {
        expect(region.scrollLeft).toBe(200);
    });
    expect(wheel(region, { deltaY: 50 })).toBe(false);

    stop();
    expect(wheel(region, { deltaY: -50 })).toBe(false);
});

test("without `pageAtEnd` the page stays still at the ends, but not under a row that fits", () => {
    const region = putRow();
    const stop = scrollAcrossByWheel({ region, pageAtEnd: false });

    expect(wheel(region, { deltaY: -50 })).toBe(true);
    region.scrollLeft = 200;
    expect(wheel(region, { deltaY: 50 })).toBe(true);
    expect(region.scrollLeft).toBe(200);

    region.style.width = "300px";
    expect(wheel(region, { deltaY: 50 })).toBe(false);
    stop();
});

test("the wheel moves a right-to-left row to its left", async () => {
    const region = putRow('dir="rtl"');
    const stop = scrollAcrossByWheel({ region, pageAtEnd: true });

    expect(wheel(region, { deltaY: -50 })).toBe(false);
    expect(wheel(region, { deltaY: 500 })).toBe(true);
    await vi.waitFor(() => {
        expect(region.scrollLeft).toBe(-200);
    });
    stop();
});

test("under reduced motion the wheel jumps", async () => {
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) =>
        real(query.includes("reduced-motion") ? "all" : query),
    );
    const region = putRow();
    const stop = scrollAcrossByWheel({ region, pageAtEnd: true });
    const seen = new Set<number>();
    region.addEventListener("scroll", () => seen.add(region.scrollLeft));

    wheel(region, { deltaY: 150 });
    await vi.waitFor(() => {
        expect([...seen]).toEqual([150]);
    });
    stop();
});

test("a sideways wheel, a zoom and a box that scrolls down stay with the browser", () => {
    const region = putRow(
        "",
        '<div id="log" style="height:20px;overflow:auto"><p style="height:90px"></p></div>',
    );
    const stop = scrollAcrossByWheel({ region, pageAtEnd: true });

    expect(wheel(region, { deltaX: 50, deltaY: 10 })).toBe(false);
    expect(wheel(region, { deltaY: 50, ctrlKey: true })).toBe(false);
    expect(wheel(region, { deltaY: 50, shiftKey: true })).toBe(false);
    expect(
        wheel(region.querySelector("#log p") as Element, { deltaY: 50 }),
    ).toBe(false);
    stop();
});

test("a frame that began before the wheel turned does not move the row back", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) =>
        frames.push(frame),
    );
    const region = putRow();
    region.scrollLeft = 100;
    const stop = scrollAcrossByWheel({ region, pageAtEnd: true });
    wheel(region, { deltaY: 50 });

    frames.shift()?.(performance.now() - 20);
    expect(region.scrollLeft).toBe(100);
    frames.shift()?.(performance.now() + 20);
    expect(region.scrollLeft).toBeGreaterThan(100);
    stop();
});

test("a Node of a Page document that grows is heard, also in one that is added later", async () => {
    const page = put('<div><div style="height:100px;overflow:auto;scrollbar-width:none"><div data-ui-node="a" style="display:contents"><p style="margin:0;height:var(--a,40px)"></p></div></div></div>');
    const region = page.firstElementChild as HTMLElement;
    let edges: OverflowEdgesType | undefined;
    const stop = watchOverflowEdges({
        region,
        onChange: (next) => (edges = next),
    });
    /** Whether something is hidden below. */
    const below = (): boolean | undefined => edges?.bottom;
    /** Waits until the first look at the sizes is over. */
    const settle = (): Promise<void> =>
        new Promise((resolve) => setTimeout(resolve, 50));
    await settle();
    expect(below()).toBe(false);

    // From around the region, so nothing in it is changed.
    page.style.setProperty("--a", "300px");
    await expect.poll(below).toBe(true);
    page.style.setProperty("--a", "40px");
    await expect.poll(below).toBe(false);

    const later = document.createElement("div");
    later.dataset["uiNode"] = "b";
    later.style.display = "contents";
    later.innerHTML = '<p style="margin:0;height:var(--b,40px)"></p>';
    region.append(later);
    await settle();
    page.style.setProperty("--b", "300px");
    await expect.poll(below).toBe(true);
    later.remove();
    await expect.poll(below).toBe(false);
    stop();
});

/** Puts a region of 100 pixels that hides 200 more, with a cover beside it. */
function putCovered(overflow: string) {
    const around = put(
        `<div><div style="width:100px;height:100px;overflow:${overflow};scrollbar-width:none"><div style="width:300px;height:300px"></div></div><div></div></div>`,
    );
    const [region, cover] = [...around.children] as [HTMLElement, HTMLElement];
    const stop = passWheelOn({ from: cover, region: () => region });
    /** Where the region is scrolled. */
    const place = () => [region.scrollLeft, region.scrollTop];

    return { around, region, cover, stop, place };
}

test("a wheel over what covers a region scrolls the region, and the page past its end", () => {
    const { around, cover, stop, place } = putCovered("auto");
    const heard = vi.fn();
    around.addEventListener("wheel", heard);

    expect(wheel(cover, { deltaY: 50 })).toBe(true);
    expect(place()).toEqual([0, 50]);
    // What is around both hears one wheel.
    expect(heard).toHaveBeenCalledOnce();
    expect(wheel(cover, { deltaX: 2, deltaMode: 1 })).toBe(true);
    expect(place()).toEqual([64, 50]);
    expect(wheel(cover, { deltaY: 1, deltaMode: 2 })).toBe(true);
    expect(place()).toEqual([64, 150]);
    expect(wheel(cover, { deltaY: 500 })).toBe(true);
    expect(wheel(cover, { deltaY: 50 })).toBe(false);

    stop();
    expect(wheel(cover, { deltaY: -50 })).toBe(false);
    expect(place()).toEqual([64, 200]);
});

test("a wheel over what covers a region leaves a zoom, and an axis that does not scroll", () => {
    const { cover, stop, place } = putCovered("hidden auto");

    expect(wheel(cover, { deltaY: 50, ctrlKey: true })).toBe(false);
    wheel(cover, { deltaY: 50, cancelable: false });
    expect(wheel(cover, { deltaX: 50 })).toBe(false);
    expect(place()).toEqual([0, 0]);
    stop();
});

test("a wheel over what covers a row moves the row sideways", async () => {
    const { region, cover, stop, place } = putCovered("auto hidden");
    const stopAcross = scrollAcrossByWheel({ region, pageAtEnd: false });

    expect(wheel(cover, { deltaY: 50 })).toBe(true);
    await vi.waitFor(() => {
        expect(place()).toEqual([50, 0]);
    });
    region.scrollLeft = 200;
    // At its end the page stays still, as it does beside the cover.
    expect(wheel(cover, { deltaY: 50 })).toBe(true);
    stopAcross();
    stop();
});
