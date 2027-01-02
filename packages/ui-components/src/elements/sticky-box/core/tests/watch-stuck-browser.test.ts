import { afterEach, expect, test, vi } from "vitest";
import { watchStuck } from "../watch-stuck.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

/** Makes the markup the body and returns its first element. */
function put(html: string): HTMLElement {
    document.body.innerHTML = html;

    return document.body.firstElementChild as HTMLElement;
}

test.each([
    ["top", "24px"],
    ["bottom", "24px"],
    ["top", "10.4px"],
    ["bottom", "10.4px"],
] as const)(
    "watchStuck counts the padding of the region at the %s, of %s",
    async (edge, padding) => {
        const mark = '<div id="mark" style="height:1px"></div>';
        const space = '<div style="height:300px"></div>';
        const region = put(
            `<div style="height:100px;overflow:auto;padding:${padding}">${edge === "top" ? mark + space : space + mark}</div>`,
        );
        const end = region.scrollHeight - region.clientHeight;
        region.scrollTop = edge === "top" ? 0 : end;
        const onChange = vi.fn();
        const stop = watchStuck({
            sentinel: document.querySelector("#mark") as Element,
            edge,
            onChange,
        });
        await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

        region.scrollTop = edge === "top" ? 3 : end - 3;
        await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
        stop();
    },
);

test("a sticky box in a component is stuck at the scroller around it", async () => {
    const region = put('<div style="height:100px;overflow:auto;margin-top:50px"><section></section><div style="height:300px"></div></div>');
    const root = region.firstElementChild?.attachShadow({ mode: "open" });
    (root as ShadowRoot).innerHTML = '<div style="height:1px"></div>';
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: root?.firstElementChild as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);
    region.scrollTop = 20;
    await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
    stop();
});

test.each([
    ["top", "auto"],
    ["bottom", "auto"],
    ["top", "2000px"],
    ["bottom", "2000px"],
    // The end of a scroll is a whole pixel, above the end of this content.
    ["bottom", "auto;height:300.4px"],
] as const)(
    "watchStuck tells when the mark passes the %s, in content %s wide",
    async (edge, width) => {
        const mark = '<div id="mark" style="height:1px"></div>';
        const space = '<div style="height:300px"></div>';
        const region = put(
            `<div style="height:100px;overflow:auto"><div style="width:${width}">${edge === "top" ? mark + space : space + mark}</div></div>`,
        );
        region.scrollTop = edge === "top" ? 0 : 1000;
        const onChange = vi.fn();
        const stop = watchStuck({
            sentinel: document.querySelector("#mark") as Element,
            edge,
            onChange,
        });
        await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

        region.scrollTop = 100;
        await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);

        stop();
    },
);

test.each([
    ["top", ""],
    ["bottom", ""],
    ["top", "hidden auto"],
] as const)(
    "a jump over the whole page is seen at the %s, with overflow %s on the body",
    async (edge, overflow) => {
        const space = '<div style="height:3000px"></div>';
        put(
            `<div>${space}<div id="mark" style="height:1px"></div>${space}</div>`,
        );
        document.body.style.overflow = overflow;
        const [start, end] = edge === "top" ? [0, 5000] : [5000, 0];
        scrollTo(0, start);
        const onChange = vi.fn();
        const stop = watchStuck({
            sentinel: document.querySelector("#mark") as Element,
            edge,
            onChange,
        });
        await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

        scrollTo(0, end);
        await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
        scrollTo(0, start);
        await expect
            .poll(() => onChange.mock.calls)
            .toEqual([[false], [true], [false]]);

        stop();
        document.body.style.overflow = "";
        scrollTo(0, 0);
    },
);

test("a jump is seen when the body scrolls inside the page", async () => {
    const space = '<div style="height:3000px"></div>';
    put(`<div>${space}<div id="mark" style="height:1px"></div>${space}</div>`);
    const style = document.createElement("style");
    style.textContent = "html, body { height: 100%; overflow: hidden auto }";
    document.head.append(style);
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

    document.body.scrollTop = 5000;
    await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
    stop();
    style.remove();
});

test("a box that hides its overflow is what holds a sticky box in it", async () => {
    const space = '<div style="height:3000px"></div>';
    const card = put(
        `<div style="height:100px;overflow:hidden"><div id="mark" style="height:1px"></div>${space}</div>`,
    );
    document.body.insertAdjacentHTML("beforeend", space);
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

    // The box leaves the view with its card, and is not held.
    scrollTo(0, 500);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChange.mock.calls).toEqual([[false]]);
    card.scrollTop = 50;
    scrollTo(0, 0);
    await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
    stop();
});

test("a mark that is not in the view, by the other edge, does not mean stuck", async () => {
    put('<div><div style="height:5000px"></div><div id="mark" style="height:1px"></div></div>');
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

    stop();
});

test("watchStuck tells of a box that is hidden while stuck and shown again", async () => {
    const region = put('<div style="height:100px;margin-top:50px;overflow:auto"><div><div id="mark" style="height:1px"></div></div><div style="height:300px"></div></div>');
    const panel = region.firstElementChild as HTMLElement;
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

    panel.hidden = true;
    region.scrollTop = 100;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onChange.mock.calls).toEqual([[false]]);

    panel.hidden = false;
    await expect.poll(() => onChange.mock.calls).toEqual([[false], [true]]);
    stop();
});

test("watchStuck reports nothing once it is stopped", async () => {
    const region = put('<div style="height:100px;overflow:auto"><div id="mark" style="height:1px"></div><div style="height:300px"></div></div>');
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "top",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);

    stop();
    region.scrollTop = 100;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(onChange.mock.calls).toEqual([[false]]);
});

test("watchStuck reports only a change", () => {
    /** Hands entries to the observer callback of `watchStuck`. */
    let report: (entries: unknown[]) => void = () => undefined;
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: typeof report) {
                report = callback;
            }
            /** Does nothing; the test reports the entries itself. */
            observe(): void {}
            /** Does nothing. */
            disconnect(): void {}
        },
    );
    try {
        const onChange = vi.fn();
        watchStuck({
            sentinel: put("<div></div>"),
            edge: "top",
            onChange,
        })();
        const entry = {
            isIntersecting: false,
            rootBounds: { top: 0 },
            boundingClientRect: { top: -5 },
        };
        report([entry]);
        report([entry]);
        expect(onChange.mock.calls).toEqual([[true]]);
    } finally {
        vi.unstubAllGlobals();
    }
});

test("a mark that a box around it cuts off is not past the edge of the page", async () => {
    put('<div style="height:100px;overflow:clip"><div style="height:300px"></div><div id="mark" style="height:1px"></div></div>');
    const onChange = vi.fn();
    const stop = watchStuck({
        sentinel: document.querySelector("#mark") as Element,
        edge: "bottom",
        onChange,
    });
    await expect.poll(() => onChange.mock.calls).toEqual([[false]]);
    stop();
});
