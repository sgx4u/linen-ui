import { afterEach, expect, test, vi } from "vitest";
import { glideByWheel } from "../glide-by-wheel.js";

const stops: (() => void)[] = [];

afterEach(() => {
    for (const stop of stops.splice(0)) stop();
    document.body.replaceChildren();
    window.scrollTo({ top: 0, behavior: "instant" });
});

/** Puts HTML on the page and makes the wheel glide in its first element. */
function put(
    html: string,
    input: Partial<Parameters<typeof glideByWheel>[0]> = {},
): HTMLElement {
    document.body.innerHTML = html;
    const root = document.body.firstElementChild as HTMLElement;
    stops.push(
        glideByWheel({ root, momentum: 0.2, orientation: "both", ...input }),
    );

    return root;
}

/** Turns the wheel over an element, and tells whether it was taken over. */
function turn(element: Element, init: WheelEventInit): boolean {
    return !element.dispatchEvent(
        new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init }),
    );
}

const wait = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

/** A box of 100 pixels that scrolls over 500 both ways. */
const box = (content = "", style = ""): string =>
    `<div style="width:100px;height:100px;overflow:auto;scrollbar-width:none;${style}"><div style="width:500px;height:500px">${content}</div></div>`;

test("a turn glides to its end, and a second one adds to it", async () => {
    const root = put(box(), { momentum: 0.6 });

    expect(turn(root, { deltaY: 100 })).toBe(true);
    expect(root.scrollTop).toBe(0);
    await vi.waitFor(() => {
        expect(root.scrollTop).toBeGreaterThan(0);
    });
    expect(root.scrollTop).toBeLessThan(100);
    turn(root, { deltaY: 100 });

    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(200);
    }, 3000);
});

test("a higher momentum takes longer", async () => {
    document.body.innerHTML = `<div>${box()}${box()}</div>`;
    const [short, long] = [
        ...(document.body.firstElementChild as HTMLElement).children,
    ] as [HTMLElement, HTMLElement];
    stops.push(
        glideByWheel({ root: short, momentum: 0.1, orientation: "both" }),
        glideByWheel({ root: long, momentum: 1, orientation: "both" }),
    );
    turn(short, { deltaY: 200 });
    turn(long, { deltaY: 200 });

    await vi.waitFor(() => {
        expect(short.scrollTop).toBe(200);
    });
    expect(long.scrollTop).toBeLessThan(200);
});

test("it stops at the end, and leaves the wheel to the browser there", async () => {
    const root = put(box());
    turn(root, { deltaY: 9000 });
    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(400);
    });

    expect(turn(root, { deltaY: 100 })).toBe(false);
    expect(turn(root, { deltaY: -1 })).toBe(true);
});

test("one pixel of a trackpad counts", async () => {
    const root = put(box());

    expect(turn(root, { deltaY: 1 })).toBe(true);
    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(1);
    });
});

test("a wheel that counts in lines moves 32 pixels for each", async () => {
    const root = put(box());
    turn(root, { deltaY: 3, deltaMode: WheelEvent.DOM_DELTA_LINE });

    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(96);
    });
});

test.each([
    { orientation: "both", init: { deltaX: 60, deltaY: 90 }, end: [60, 90] },
    {
        orientation: "both",
        init: { deltaY: 90, shiftKey: true },
        end: [90, 0],
    },
    { orientation: "vertical", init: { deltaY: 90 }, end: [0, 90] },
    { orientation: "vertical", init: { deltaX: 90 }, end: undefined },
    { orientation: "horizontal", init: { deltaY: 90 }, end: [90, 0] },
    { orientation: "horizontal", init: { deltaX: 90 }, end: [90, 0] },
] as const)(
    "$orientation turns $init into $end",
    async ({ orientation, init, end }) => {
        const root = put(box(), { orientation });

        expect(turn(root, init)).toBe(end !== undefined);
        await vi.waitFor(() => {
            expect([root.scrollLeft, root.scrollTop]).toEqual(end ?? [0, 0]);
        });
    },
);

test("the innermost region that can go that way scrolls", async () => {
    const root = put(box(box()));
    const inner = root.querySelector("div > div > div") as HTMLElement;
    turn(inner, { deltaY: 900 });
    await vi.waitFor(() => {
        expect(inner.scrollTop).toBe(400);
    });
    expect(root.scrollTop).toBe(0);

    turn(inner, { deltaY: 50 });
    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(50);
    });
});

test("around content that does not scroll, it moves the page", async () => {
    const root = put('<div style="height:5000px"></div>');

    expect(turn(root, { deltaY: 120 })).toBe(true);
    await vi.waitFor(() => {
        expect(document.scrollingElement?.scrollTop).toBe(120);
    });
});

test("a page that is locked, as behind a Dialog, stays still", () => {
    const root = put('<div style="height:5000px"></div>');
    document.documentElement.style.overflow = "hidden";

    expect(turn(root, { deltaY: 120 })).toBe(false);
    document.documentElement.style.overflow = "";
});

test("it moves a region around it", async () => {
    document.body.innerHTML = box("<p>Words</p>");
    const root = document.querySelector("p") as HTMLElement;
    const region = document.body.firstElementChild as HTMLElement;
    stops.push(glideByWheel({ root, momentum: 0.2, orientation: "both" }));
    turn(root, { deltaY: 70 });

    await vi.waitFor(() => {
        expect(region.scrollTop).toBe(70);
    });
});

test.each([
    {
        what: "right to left",
        style: "direction:rtl",
        init: { deltaX: -80 },
        end: [-80, 0],
    },
    {
        what: "from the bottom",
        style: "display:flex;flex-direction:column-reverse",
        init: { deltaY: -80 },
        end: [0, -80],
    },
])(
    "content that starts $what scrolls below 0",
    async ({ style, init, end }) => {
        const root = put(
            box("", style).replace("height:500px", "height:500px;flex:none"),
        );
        expect(turn(root, init)).toBe(true);

        await vi.waitFor(() => {
            expect([root.scrollLeft, root.scrollTop]).toEqual(end);
        });
    },
);

test("another scroll ends the glide", async () => {
    const root = put(box(), { momentum: 1 });
    turn(root, { deltaY: 300 });
    await vi.waitFor(() => {
        expect(root.scrollTop).toBeGreaterThan(5);
    });

    root.scrollTo({ top: 0, behavior: "instant" });
    await wait(150);

    expect(root.scrollTop).toBe(0);
});

test.each([
    { what: "button", press: new PointerEvent("pointerdown") },
    { what: "key", press: new KeyboardEvent("keydown", { key: "End" }) },
])(
    "a press of a $what ends the glide, so the smooth scroll it starts arrives",
    async ({ press }) => {
        const root = put(box(), { momentum: 1 });
        turn(root, { deltaY: 300 });
        await vi.waitFor(() => {
            expect(root.scrollTop).toBeGreaterThan(5);
        });

        // Also of one beside the region.
        document.body.dispatchEvent(press);
        root.scrollTo({ top: 400, behavior: "smooth" });
        await vi.waitFor(() => {
            expect(root.scrollTop).toBe(400);
        }, 3000);
    },
);

test("the Shift key that is held for a sideways glide does not end it", async () => {
    const root = put(box());
    turn(root, { deltaY: 90, shiftKey: true });
    // A key that is held is pressed again and again.
    const held = setInterval(() => {
        root.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Shift",
                repeat: true,
                bubbles: true,
            }),
        );
    }, 10);
    stops.push(() => {
        clearInterval(held);
    });

    await vi.waitFor(() => {
        expect(root.scrollLeft).toBe(90);
    });
});

test("content that becomes shorter shortens the glide", async () => {
    const root = put(box(), { momentum: 0.6 });
    turn(root, { deltaY: 400 });
    (root.firstElementChild as HTMLElement).style.height = "150px";

    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(50);
    });
    await wait(60);
    expect(root.scrollTop).toBe(50);
});

test("it leaves these to the browser", () => {
    const root = put(box('<input type="number"><select></select>'));
    const input = root.querySelector("input") as HTMLElement;

    expect(turn(root, { deltaY: 90, ctrlKey: true })).toBe(false);
    expect(turn(root, { deltaY: 90, cancelable: false })).toBe(false);
    expect(turn(input, { deltaY: 90 })).toBe(false);
    expect(turn(root.querySelector("select") as Element, { deltaY: 90 })).toBe(
        false,
    );

    root.style.scrollSnapType = "y mandatory";
    expect(turn(root, { deltaY: 90 })).toBe(false);
});

test("a wheel another listener took is not scrolled again", async () => {
    const root = put(box("<p>Map</p>"));
    const map = root.querySelector("p") as HTMLElement;
    map.addEventListener("wheel", (event) => {
        event.preventDefault();
    });
    turn(map, { deltaY: 90 });
    await wait(60);

    expect(root.scrollTop).toBe(0);
});

test("a region that keeps its scroll does not move what is around it", () => {
    const root = put(box(box("", "overscroll-behavior:contain")));
    const inner = root.querySelector("div > div > div") as HTMLElement;

    expect(turn(inner, { deltaY: -50 })).toBe(false);
    root.scrollTo({ top: 100, behavior: "instant" });
    expect(turn(inner, { deltaY: -50 })).toBe(false);
});

test("reduced motion leaves the wheel to the browser", () => {
    const root = put(box());
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);

    expect(turn(root, { deltaY: 90 })).toBe(false);
    vi.restoreAllMocks();
});

test("stopping ends the glide and gives the wheel back", async () => {
    const root = put(box(), { momentum: 1 });
    turn(root, { deltaY: 300 });
    stops.pop()?.();
    await wait(60);

    expect(root.scrollTop).toBe(0);
    expect(turn(root, { deltaY: 90 })).toBe(false);
});

test("a textarea that scrolls is left to the browser", () => {
    const root = put(
        box(`<textarea style="height:40px">${"a\n".repeat(50)}</textarea>`),
    );

    expect(
        turn(root.querySelector("textarea") as Element, { deltaY: 10 }),
    ).toBe(false);
});

/** Gives `html` and `body` styles for one test. */
function stylePageBox(css: string): void {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    stops.push(() => {
        style.remove();
    });
}

test("the page glides while the body hides what is too wide", async () => {
    stylePageBox("html, body { height: 100% } body { overflow-x: hidden }");
    const root = put('<div style="height:5000px"></div>');

    expect(turn(root, { deltaY: 120 })).toBe(true);
    await vi.waitFor(() => {
        expect(document.scrollingElement?.scrollTop).toBe(120);
    });
});

test("a page that the body locks stays still", () => {
    stylePageBox("body { overflow: hidden }");
    const root = put('<div style="height:5000px"></div>');

    expect(turn(root, { deltaY: 120 })).toBe(false);
});

test("a body that scrolls inside the page glides", async () => {
    stylePageBox("html, body { height: 100%; overflow: hidden auto }");
    const root = put('<div style="height:5000px"></div>');

    expect(turn(root, { deltaY: 120 })).toBe(true);
    await vi.waitFor(() => {
        expect(document.body.scrollTop).toBe(120);
    });
});

test("with horizontal, a list inside that scrolls down keeps an upright wheel", async () => {
    const list = '<div id="list" style="width:80px;height:80px;overflow:hidden auto"><p style="height:200px"></p></div>';
    const root = put(box(list), { orientation: "horizontal" });
    const words = root.querySelector("p") as HTMLElement;

    expect(turn(words, { deltaY: 90 })).toBe(false);
    // At its end, the row goes on.
    root.querySelector("#list")?.scrollTo({ top: 500, behavior: "instant" });
    expect(turn(words, { deltaY: 90 })).toBe(true);
    await vi.waitFor(() => {
        expect(root.scrollLeft).toBe(90);
    });
});

test("a region that is no flex box starts at its top, whatever its flex direction", () => {
    const root = put(box("", "flex-direction:column-reverse"));

    expect(turn(root, { deltaY: 90 })).toBe(true);
});

test("a frame that began before the turn does not move it back", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) =>
        frames.push(frame),
    );
    const root = put(box());
    root.scrollTop = 200;
    turn(root, { deltaY: 100 });

    frames.shift()?.(performance.now() - 20);
    expect(root.scrollTop).toBe(200);
    frames.shift()?.(performance.now() + 20);
    expect(root.scrollTop).toBeGreaterThan(200);
    vi.restoreAllMocks();
});

test("a region that keeps its sideways scroll does not move what is around it", () => {
    const root = put(box(box("", "overscroll-behavior:contain")));
    const inner = root.querySelector("div > div > div") as HTMLElement;
    root.scrollTo({ left: 100, behavior: "instant" });

    expect(turn(inner, { deltaX: -50 })).toBe(false);
});

test("with horizontal, a wheel down moves a right-to-left row to its left", async () => {
    const root = put(box("", "direction:rtl"), { orientation: "horizontal" });

    expect(turn(root, { deltaY: 90 })).toBe(true);
    await vi.waitFor(() => {
        expect(root.scrollLeft).toBe(-90);
    });
});

test("a region in a web component scrolls, and its field keeps the wheel", async () => {
    const root = put(box('<div id="host"></div>'));
    const shadow = (root.querySelector("#host") as Element).attachShadow({
        mode: "open",
    });
    shadow.innerHTML = box('<input type="number">');
    const inner = shadow.firstElementChild as HTMLElement;

    expect(
        turn(inner.querySelector("input") as Element, {
            deltaY: 50,
            composed: true,
        }),
    ).toBe(false);
    expect(turn(inner, { deltaY: 50, composed: true })).toBe(true);
    await vi.waitFor(() => {
        expect(inner.scrollTop).toBe(50);
    });
    expect(root.scrollTop).toBe(0);

    // At its end, the region around the component goes on.
    inner.scrollTo({ top: 400, behavior: "instant" });
    turn(inner, { deltaY: 50, composed: true });
    await vi.waitFor(() => {
        expect(root.scrollTop).toBe(50);
    });
});
