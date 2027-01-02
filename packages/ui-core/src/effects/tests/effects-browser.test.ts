import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { beam } from "../beam.js";
import { bounce } from "../bounce.js";
import { confetti } from "../confetti.js";
import { glow } from "../glow.js";
import { magnet } from "../magnet.js";
import { ripple } from "../ripple.js";
import { shine } from "../shine.js";
import { spotlight } from "../spotlight.js";
import { squish } from "../squish.js";
import { stagger } from "../stagger.js";
import { tilt } from "../tilt.js";

/** What the effect of each test is on. */
let element: HTMLElement;

beforeEach(() => {
    element = document.createElement("div");
    element.style.cssText = "width:100px;height:40px;border:2px solid";
    document.body.append(element);
});

afterEach(() => {
    vi.restoreAllMocks();
    element.remove();
});

/** Asks for less motion, or not. */
function reduceMotion(): void {
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
}

/** Presses the element at a place from its corner. */
function press(x: number, y: number): void {
    const { left, top } = element.getBoundingClientRect();
    element.dispatchEvent(
        new PointerEvent("pointerdown", {
            clientX: left + x,
            clientY: top + y,
        }),
    );
}

/** Waits for some frames. */
async function frames(count: number): Promise<void> {
    for (let index = 0; index < count; index += 1) {
        await new Promise((resolve) => {
            requestAnimationFrame(resolve);
        });
    }
}

test("a ripple starts where the element is pressed, and is gone at its end", async () => {
    const stop = ripple(element);
    press(20, 10);
    const wave = element.querySelector("span span") as HTMLElement;
    const { left, top } = element.getBoundingClientRect();
    wave.getAnimations()[0]?.pause();
    wave.style.scale = "1";
    wave.getAnimations()[0]?.effect?.updateTiming({ delay: 0 });
    const box = wave.getBoundingClientRect();

    expect(getComputedStyle(element).position).toBe("relative");
    expect((box.left + box.right) / 2 - left).toBeCloseTo(20, 0);
    expect((box.top + box.bottom) / 2 - top).toBeCloseTo(10, 0);
    // It reaches the farthest corner.
    expect(wave.offsetWidth / 2).toBeGreaterThanOrEqual(Math.hypot(80, 30) - 1);

    wave.getAnimations()[0]?.finish();
    await expect.poll(() => element.childElementCount).toBe(0);
    stop();
    press(20, 10);
    expect(element.childElementCount).toBe(0);
});

test("a ripple keeps the position an element has", () => {
    element.style.position = "absolute";
    ripple(element);
    press(5, 5);

    expect(element.style.position).toBe("absolute");
});

test("a disabled or busy element has no ripple, nor one under reduced motion", () => {
    ripple(element);
    for (const name of ["aria-disabled", "aria-busy"]) {
        element.setAttribute(name, "true");
        press(5, 5);
        expect(element.childElementCount).toBe(0);
        element.removeAttribute(name);
    }
    reduceMotion();
    press(5, 5);

    expect(element.childElementCount).toBe(0);
});

test("a button that is disabled by its attribute has no ripple", () => {
    const button = document.createElement("button");
    element.replaceWith(button);
    element = button;
    ripple(button);
    button.disabled = true;
    press(5, 5);
    expect(button.childElementCount).toBe(0);

    button.disabled = false;
    press(5, 5);
    expect(button.childElementCount).toBe(1);
});

test("a tilt leans back while a field moves the element, and swings upright", async () => {
    element.style.position = "absolute";
    element.style.left = "0px";
    const stop = tilt(element);
    /** The leans of the next frames, in degrees. */
    const leans = async (): Promise<readonly number[]> => {
        const angles: number[] = [];
        for (let index = 0; index < 6; index += 1) {
            await frames(1);
            angles.push(Number.parseFloat(element.style.rotate || "0"));
        }

        return angles;
    };
    /** Moves it as a field does. */
    const move = (left: number): void => {
        document.dispatchEvent(new Event("input"));
        element.style.left = `${String(left)}px`;
    };

    move(30);
    move(60);
    expect(Math.min(...(await leans()))).toBeLessThan(-2);
    await expect.poll(() => element.style.rotate, { timeout: 4000 }).toBe("");

    move(0);
    expect(Math.max(...(await leans()))).toBeGreaterThan(2);
    stop();
    expect(element.style.rotate).toBe("");
    move(90);
    await frames(3);
    expect(element.style.rotate).toBe("");
});

test("a tilt stays upright under reduced motion", async () => {
    reduceMotion();
    element.style.position = "absolute";
    const stop = tilt(element);
    document.dispatchEvent(new Event("input"));
    element.style.left = "80px";
    await frames(3);

    expect(element.style.rotate).toBe("");
    stop();
});

test("a bounce changes the curve of the transitions, and gives it back", () => {
    const stop = bounce(element);
    // Also where the theme has no such variable.
    expect(getComputedStyle(element).transitionTimingFunction).toBe("cubic-bezier(0.34, 1.4, 0.64, 1)");

    stop();
    expect(element.style.transitionTimingFunction).toBe("");
});

/** Fills the element with a menu, which opens with a transition or without. */
function openMenu(transition = "opacity 200ms"): void {
    element.popover = "manual";
    element.innerHTML =
        '<i></i><div role="group"><b></b><b></b></div><div popover></div>' +
        "<i></i>".repeat(9);
    element.style.transition = transition;
    element.style.opacity = "0";
    element.showPopover();
    void element.offsetWidth;
    element.style.opacity = "1";
}

/** The delay of what moves in each item, in milliseconds. */
function delays(): readonly (number | undefined)[] {
    return [...element.querySelectorAll("i, b, div")].map(
        (item) => item.getAnimations()[0]?.effect?.getTiming().delay,
    );
}

test("a stagger lets the items come in one after another as the layer opens", () => {
    openMenu();
    const stop = stagger(element);

    // The group and the layer inside are no items, and the last ones start together.
    expect(delays()).toEqual([
        0,
        undefined,
        0,
        20,
        undefined,
        ...[60, 80, 100, 120, 140, 160, 160, 160, 160],
    ]);

    stop();
    expect(delays().every((delay) => delay === undefined)).toBe(true);
});

test("a stagger brings each item to the look it has by itself", () => {
    element.innerHTML = '<i style="display:block;opacity:0.5;translate:3px"></i>';
    element.animate({ opacity: [0, 1] }, 200);
    stagger(element);
    const item = element.firstElementChild as HTMLElement;
    const [animation] = item.getAnimations();
    animation!.pause();

    animation!.currentTime = 0;
    expect(getComputedStyle(item).opacity).toBe("0");
    animation!.currentTime = 149.99;
    expect(Number(getComputedStyle(item).opacity)).toBeCloseTo(0.5, 2);
    expect(parseFloat(getComputedStyle(item).translate)).toBeCloseTo(3, 1);
});

test("a stagger leaves a layer alone that is open already, or opens at once", () => {
    openMenu();
    element.getAnimations()[0]!.currentTime = 60;
    stagger(element)();
    expect(delays().every((delay) => delay === undefined)).toBe(true);

    element.hidePopover();
    openMenu("none");
    stagger(element)();
    expect(delays().every((delay) => delay === undefined)).toBe(true);
});

test("a stagger works in a box that is no popover", () => {
    element.innerHTML = "<i></i><i></i>";
    element.animate({ opacity: [0, 1] }, 200);
    stagger(element);

    expect(delays()).toEqual([0, 20]);
});

/** Sends a pointer event to a place from the corner of the element. */
function point(type: string, x = 50, y = 20, pointerType = "mouse"): void {
    const { left, top } = element.getBoundingClientRect();
    element.dispatchEvent(
        new PointerEvent(type, {
            clientX: left + x,
            clientY: top + y,
            pointerType,
        }),
    );
}

test.each([
    ["shine", shine, "pointerenter"],
    ["glow", glow, "pointermove"],
    ["squish", squish, "pointerdown"],
    ["confetti", confetti, "pointerdown"],
] as const)(
    "%s leaves a disabled element alone, one under reduced motion, and one it was taken from",
    (_, effect, type) => {
        /** What the effect has drawn or moved. */
        const drawn = (): number =>
            element.childElementCount + element.getAnimations().length;
        const stop = effect(element);
        element.setAttribute("aria-disabled", "true");
        point(type);
        expect(drawn()).toBe(0);
        element.removeAttribute("aria-disabled");

        point(type);
        expect(drawn()).toBe(1);

        stop();
        for (const child of [...element.children]) child.remove();
        point(type);
        expect(drawn()).toBe(0);

        effect(element);
        reduceMotion();
        point(type);
        expect(drawn()).toBe(0);
    },
);

test("a shine runs over the element once for each time the pointer comes in", async () => {
    shine(element);
    point("pointerenter");
    point("pointerenter");
    expect(element.childElementCount).toBe(1);

    element.firstElementChild!.firstElementChild!.getAnimations()[0]!.finish();
    await expect.poll(() => element.childElementCount).toBe(0);
    point("pointerenter");
    expect(element.childElementCount).toBe(1);
});

test("a glow follows the pointer, and is gone after it leaves", async () => {
    glow(element);
    point("pointermove", 30, 10);
    const light = element.firstElementChild as HTMLElement;
    // From inside the border of two pixels.
    expect(light.style.background).toContain("28px 8px");
    point("pointermove", 60, 12);
    expect(light.style.background).toContain("58px 10px");
    expect(element.childElementCount).toBe(1);

    point("pointerleave");
    await expect.poll(() => element.childElementCount).toBe(0);
});

test("a magnet pulls the element towards the mouse, and lets it glide back", async () => {
    /** How far it is from its place. */
    const place = (): readonly number[] =>
        element.style.translate.split(" ").map(Number.parseFloat);
    element.style.boxSizing = "border-box";
    const stop = magnet(element);
    point("pointermove", 90, 20, "touch");
    await frames(2);
    expect(element.style.translate).toBe("");

    // Forty pixels from the middle, and it goes a quarter of the way.
    point("pointermove", 90, 20);
    await expect.poll(() => place()[0]).toBe(10);
    point("pointerleave");
    await expect.poll(() => element.style.translate).toBe("");

    point("pointermove", 90, 20);
    await frames(3);
    stop();
    expect(element.style.translate).toBe("");
    point("pointermove", 90, 20);
    await frames(2);
    expect(element.style.translate).toBe("");
});

test.each([
    ["glow", glow],
    ["spotlight", spotlight],
    ["beam", beam],
    ["magnet", magnet],
])("a %s leaves the element alone under reduced motion", async (_, effect) => {
    reduceMotion();
    const stop = effect(element);
    point("pointermove", 30, 10);
    point("pointerleave");
    await frames(2);

    expect(element.childElementCount).toBe(0);
    expect(element.style.translate).toBe("");
    stop();
});

test.each([
    ["glow", glow],
    ["spotlight", spotlight],
    ["beam", beam],
    ["magnet", magnet],
])("a %s leaves a disabled or busy element alone", async (_, effect) => {
    for (const name of ["aria-disabled", "aria-busy"]) {
        element.setAttribute(name, "true");
        const stop = effect(element);
        point("pointermove", 30, 10);
        await frames(2);

        expect(element.childElementCount).toBe(0);
        expect(element.style.translate).toBe("");
        stop();
        element.removeAttribute(name);
    }
});

test("a squish holds the element small, and lets it spring back", async () => {
    const stop = squish(element);
    point("pointerup");
    expect(element.getAnimations()).toHaveLength(0);

    point("pointerdown");
    element.getAnimations()[0]!.finish();
    expect(getComputedStyle(element).scale).toBe("0.93");

    // A second finger.
    point("pointerdown");
    point("pointerup");
    point("pointerup");
    await expect.poll(() => element.getAnimations().length).toBe(0);
    expect(getComputedStyle(element).scale).toBe("none");
    stop();
});

test("the confetti flies from the press, above the page, and is gone at its end", async () => {
    confetti(element);
    const { left, top } = element.getBoundingClientRect();
    const width = document.documentElement.scrollWidth;
    press(30, 10);
    const layer = element.firstElementChild as HTMLElement;
    const pieces = [...layer.children] as HTMLElement[];

    expect(layer.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
    expect(layer.getBoundingClientRect().width).toBe(
        document.documentElement.clientWidth,
    );
    expect(document.documentElement.scrollWidth).toBe(width);
    expect(pieces.length).toBeGreaterThan(20);
    expect([pieces[0]!.style.left, pieces[0]!.style.top]).toEqual([
        `${String(left + 26)}px`,
        `${String(top + 4)}px`,
    ]);

    pieces[0]!.getAnimations()[0]!.finish();
    await expect.poll(() => pieces[0]!.isConnected).toBe(false);
    expect(layer.isConnected).toBe(true);
    for (const piece of pieces.slice(1)) piece.getAnimations()[0]!.finish();
    await expect.poll(() => element.childElementCount).toBe(0);
});

test("a spotlight follows the pointer over the border too, and is gone after it leaves", async () => {
    element.style.setProperty("--secondary", "rgb(1, 2, 3)");
    const stop = spotlight(element);
    const { left, top } = element.getBoundingClientRect();
    const move = (x: number): void => {
        element.dispatchEvent(
            new PointerEvent("pointermove", {
                clientX: left + x,
                clientY: top + 10,
            }),
        );
    };
    move(20);
    const layer = element.firstElementChild as HTMLElement;

    expect(layer.getBoundingClientRect().left).toBe(left);
    expect(
        getComputedStyle(layer.firstElementChild as HTMLElement)
            .backgroundImage,
    ).toContain("rgb(1, 2, 3)");
    expect(layer.style.getPropertyValue("--x")).toBe("20px");

    move(50);
    expect(element.childElementCount).toBe(1);
    expect(layer.style.getPropertyValue("--x")).toBe("50px");

    element.dispatchEvent(new PointerEvent("pointerleave"));
    await expect.poll(() => element.childElementCount).toBe(0);

    move(20);
    stop();
    element.dispatchEvent(new PointerEvent("pointerleave"));
    expect(element.childElementCount).toBe(0);

    reduceMotion();
    spotlight(element);
    move(20);
    expect(element.childElementCount).toBe(0);
});

test("a beam runs around the border, and rests while it is out of view", async () => {
    element.style.position = "fixed";
    element.style.top = "0";
    element.style.setProperty("--primary", "rgb(1, 2, 3)");
    const stop = beam(element);
    const light = element.querySelector("span span") as HTMLElement;
    expect(getComputedStyle(light).backgroundImage).toContain("rgb(1, 2, 3)");
    const run = light.getAnimations()[0] as Animation;
    await expect.poll(() => run.playState).toBe("running");

    element.style.top = "-500px";
    await expect.poll(() => run.playState).toBe("paused");
    element.style.top = "0";
    await expect.poll(() => run.playState).toBe("running");

    stop();
    expect(element.childElementCount).toBe(0);

    reduceMotion();
    beam(element)();
    expect(element.childElementCount).toBe(0);
});
