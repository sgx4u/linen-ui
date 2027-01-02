import { afterEach, expect, test } from "vitest";
import { coverElement, followAnchor } from "../place-layer.js";

afterEach(() => {
    document.body.replaceChildren();
});

/** A fixed anchor of 80 by 32 and a fixed layer of 100 by 50. */
function page(dir = "ltr") {
    document.body.innerHTML = `<div dir="${dir}"><div id="anchor" style="position:fixed;left:150px;top:100px;width:80px;height:32px"></div><div id="layer" style="position:fixed;margin:0;width:100px;height:50px;overflow:auto"></div></div>`;

    return {
        anchor: document.querySelector("#anchor") as HTMLElement,
        layer: document.querySelector("#layer") as HTMLElement,
    };
}

/** The place and the custom properties of a layer. */
function written(layer: HTMLElement) {
    const { style } = layer;

    return {
        side: layer.dataset["side"],
        left: style.left,
        top: style.top,
        anchor: style.getPropertyValue("--anchor-width"),
        arrow: style.getPropertyValue("--arrow"),
    };
}

test("a layer is put beside its anchor and follows it until it is stopped", async () => {
    const { anchor, layer } = page();
    const stop = followAnchor({ anchor, layer });

    expect(written(layer)).toEqual({
        side: "bottom",
        left: "140px",
        top: "138px",
        anchor: "80px",
        arrow: "50px",
    });
    expect(layer.style.getPropertyValue("--room")).toBe(
        `${String(window.innerHeight - 144)}px`,
    );

    anchor.style.top = "110px";
    window.dispatchEvent(new Event("resize"));
    expect(layer.style.top).toBe("148px");

    anchor.style.top = "120px";
    anchor.parentElement?.dispatchEvent(new Event("scroll"));
    expect(layer.style.top).toBe("158px");

    anchor.style.width = "120px";
    await expect.poll(() => written(layer).anchor).toBe("120px");

    stop();
    anchor.style.top = "200px";
    window.dispatchEvent(new Event("resize"));
    expect(layer.style.top).toBe("158px");
});

test("a layer at the side has its arrow down its side", () => {
    const { anchor, layer } = page();
    const stop = followAnchor({ anchor, layer, side: "right", align: "start" });

    expect(written(layer)).toMatchObject({
        side: "right",
        left: "236px",
        top: "100px",
        arrow: "16px",
    });
    stop();
});

test("the arrow stays on a layer that is much shorter than its anchor", () => {
    const { anchor, layer } = page();
    anchor.style.width = "240px";

    let stop = followAnchor({ anchor, layer, align: "start" });
    expect(written(layer).arrow).toBe("84px");
    stop();

    stop = followAnchor({ anchor, layer, align: "end" });
    expect(written(layer).arrow).toBe("16px");
    stop();

    layer.style.height = "20px";
    stop = followAnchor({ anchor, layer, side: "right", align: "start" });
    expect(written(layer).arrow).toBe("10px");
    stop();
});

test("the height a layer wants counts while it scrolls in a smaller one", () => {
    const { anchor, layer } = page();
    anchor.style.top = `${String(window.innerHeight - 92)}px`;
    layer.innerHTML = `<div style="height:200px"></div>`;
    const stop = followAnchor({ anchor, layer });

    // 48 pixels are under the anchor, too few for the 200 it wants.
    expect(layer.dataset["side"]).toBe("top");
    stop();
});

test("an arrow that stands out of a layer does not push it from its anchor", () => {
    const { anchor, layer } = page();
    layer.style.overflow = "visible";
    layer.innerHTML = `<div style="position:absolute;bottom:-5px;height:8px;width:8px"></div>`;
    const stop = followAnchor({ anchor, layer, side: "top" });

    // Its 50 pixels and the gap of 6 above the anchor at 100.
    expect(layer.style.top).toBe("44px");
    stop();
});

test("the start of a layer is its right in a page that reads right to left", () => {
    const { anchor, layer } = page("rtl");
    const stop = followAnchor({ anchor, layer, align: "start" });

    expect(layer.style.left).toBe("130px");
    stop();
});

test.each([
    ["ltr", "start", "44px"],
    ["ltr", "end", "236px"],
    ["rtl", "start", "236px"],
    ["rtl", "end", "44px"],
] as const)(
    "in a page that reads %s, a layer at the %s is at %s",
    (dir, side, left) => {
        const { anchor, layer } = page(dir);
        const stop = followAnchor({ anchor, layer, side });

        expect(layer.style.left).toBe(left);
        stop();
    },
);

test("a layer is laid over an element with space around it until it is stopped", async () => {
    const { anchor, layer } = page();
    const stop = coverElement({ target: anchor, layer, padding: 6 });
    /** The four inline styles. */
    const box = () => [
        layer.style.left,
        layer.style.top,
        layer.style.width,
        layer.style.height,
    ];

    expect(box()).toEqual(["144px", "94px", "92px", "44px"]);
    anchor.style.height = "40px";
    await expect.poll(box).toEqual(["144px", "94px", "92px", "52px"]);

    stop();
    anchor.style.left = "0";
    window.dispatchEvent(new Event("resize"));
    expect(layer.style.left).toBe("144px");
});

test("a layer grows out of the point that was pressed, or of the middle of its anchor", () => {
    const { anchor, layer } = page();
    const originOf = (): string => layer.style.getPropertyValue("--origin");

    // The anchor is 10 pixels to the right of the layer and 38 above it.
    followAnchor({ anchor, layer })();
    expect(originOf()).toBe("50px -22px");

    const stop = followAnchor({ anchor, layer, pressed: { left: 5, top: 8 } });
    expect(originOf()).toBe("15px -30px");

    // The point stays where it is on the anchor.
    anchor.style.top = `${String(window.innerHeight - 40)}px`;
    window.dispatchEvent(new Event("resize"));
    expect(layer.dataset["side"]).toBe("top");
    expect(originOf()).toBe("15px 64px");
    stop();
});

test("a layer is placed again when a box around its anchor has moved by a transition", () => {
    const { anchor, layer } = page();
    const stop = followAnchor({ anchor, layer });
    const end = (): Event => new Event("transitionend", { bubbles: true });

    anchor.style.top = "120px";
    layer.dispatchEvent(end());
    expect(layer.style.top).toBe("138px");
    anchor.parentElement?.dispatchEvent(end());
    expect(layer.style.top).toBe("158px");
    stop();
});

test("a layer keeps its gap from the bar its anchor is in", () => {
    const { anchor, layer } = page();
    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;left:50px;top:90px;width:400px;height:60px";
    document.body.append(bar);

    const stop = followAnchor({ anchor, layer, bar, align: "start", gap: 8 });
    stop();

    // Under the bar, and in line with the anchor.
    expect(written(layer)).toMatchObject({
        left: "150px",
        top: "158px",
        anchor: "80px",
    });
});

test.each(["max-height:60px", "height:60px;max-height:var(--room)"])(
    "a layer that scrolls in a limit of its own, %s, is placed by that height",
    (limit) => {
        const { anchor, layer } = page();
        layer.style.cssText += `;height:auto;${limit}`;
        layer.innerHTML = `<div style="height:200px"></div>`;
        anchor.style.top = `${String(window.innerHeight - 110)}px`;
        const stop = followAnchor({ anchor, layer });

        // 66 pixels are under the anchor, enough for its 60.
        expect(layer.dataset["side"]).toBe("bottom");

        anchor.style.top = `${String(window.innerHeight - 60)}px`;
        window.dispatchEvent(new Event("resize"));
        expect(layer.dataset["side"]).toBe("top");
        expect(layer.style.top).toBe(`${String(window.innerHeight - 126)}px`);
        stop();
    },
);

test("a layer held in its room is placed by the height it wants", () => {
    const { anchor, layer } = page();
    layer.style.cssText += ";height:auto;max-height:var(--room)";
    layer.innerHTML = `<div style="height:3000px"></div>`;
    const stop = followAnchor({ anchor, layer });
    /** Where the layer is with its anchor this far above the end of the window. */
    const placed = (end: number) => {
        anchor.style.top = `${String(window.innerHeight - end)}px`;
        window.dispatchEvent(new Event("resize"));

        return [layer.dataset["side"], layer.style.top];
    };
    expect(layer.dataset["side"]).toBe("bottom");

    expect(placed(100)).toEqual(["top", "6px"]);
    // The room above it grows by 50 pixels, and the layer with it.
    expect(placed(50)).toEqual(["top", "6px"]);
    expect(placed(window.innerHeight - 100)).toEqual(["bottom", "138px"]);
    stop();
});

test("a layer above its anchor is placed again when it grows", async () => {
    const { anchor, layer } = page();
    const stop = followAnchor({ anchor, layer, side: "top" });
    expect(layer.style.top).toBe("44px");

    layer.style.height = "70px";
    await expect.poll(() => layer.style.top).toBe("24px");
    stop();
});
