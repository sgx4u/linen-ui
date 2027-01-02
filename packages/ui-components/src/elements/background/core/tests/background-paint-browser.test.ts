import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { paintBackground } from "../background-paint.js";
import {
    backgroundEffects,
    type BackgroundEffectType,
} from "../background-shaders.js";

let layer: HTMLElement;
let swatches: HTMLElement;
let painter: ReturnType<typeof paintBackground> | undefined;

beforeEach(() => {
    layer = document.createElement("div");
    layer.style.cssText = "position:fixed;top:0;left:0;width:80px;height:40px";
    swatches = document.createElement("div");
    swatches.innerHTML = '<i style="background:rgb(255 0 0)"></i><i style="background:rgb(255 0 0)"></i>';
    layer.append(swatches);
    document.body.append(layer);
});

afterEach(() => {
    painter?.stop();
    painter = undefined;
    layer.remove();
    vi.restoreAllMocks();
});

/** What the effect told of its picture. */
const painted: boolean[] = [];

/** Starts an effect and waits for its first picture. */
async function start(effect: BackgroundEffectType, speed = 0): Promise<void> {
    await new Promise<void>((resolve) => {
        const onChange = (isPainted: boolean): void => {
            painted.push(isPainted);
            resolve();
        };
        painter = paintBackground(layer, swatches, onChange);
        painter.change({ effect, speed });
    });
}

/** The points the canvas shows, read in the frame that paints them. */
function points(): Uint8ClampedArray {
    const copy = document.createElement("canvas");
    const source = layer.querySelector("canvas")!;
    copy.width = source.width;
    copy.height = source.height;
    const context = copy.getContext("2d")!;
    context.drawImage(source, 0, 0);

    return context.getImageData(0, 0, copy.width, copy.height).data;
}

/** The sums of red, green, blue and strength over the canvas. */
const sums = (data: Uint8ClampedArray): number[] =>
    [0, 1, 2, 3].map((part) =>
        data.reduce(
            (sum, value, index) => (index % 4 === part ? sum + value : sum),
            0,
        ),
    );

/** Waits until the canvas shows what `check` asks for. */
const shows = (check: (total: number[]) => void): Promise<void> =>
    vi.waitFor(
        async () => {
            await new Promise(requestAnimationFrame);
            check(sums(points()));
        },
        { timeout: 3000 },
    );

test.each(backgroundEffects)(
    "%s paints its color, and leaves a part of the box empty",
    async (effect) => {
        await start(effect, 1);
        await shows(([red, , blue, strength]) => {
            expect(red).toBeGreaterThan(blue!);
            expect(strength).toBeGreaterThan(0);
        });
        const strengths = points().filter((_, index) => index % 4 === 3);
        expect(Math.min(...strengths)).toBeLessThan(90);
    },
);

test("it follows the colors when they change", async () => {
    await start("mesh", 1);
    await shows(([red, , blue]) => {
        expect(red).toBeGreaterThan(blue!);
    });
    for (const swatch of swatches.children) {
        (swatch as HTMLElement).style.background = "blue";
    }
    await shows(([red, , blue]) => {
        expect(blue).toBeGreaterThan(red!);
    });
});

/** Counts the frames asked for in a tenth of a second. */
async function framesOf(run: () => Promise<void>): Promise<number> {
    const ask = vi.spyOn(window, "requestAnimationFrame");
    await run();
    ask.mockClear();
    await new Promise((done) => setTimeout(done, 100));

    return ask.mock.calls.length;
}

test("it moves at a speed, and stands still at 0", async () => {
    expect(await framesOf(() => start("silk", 0))).toBe(0);
    painter?.stop();
    expect(await framesOf(() => start("silk", 1))).toBeGreaterThan(0);
});

/** Keeps every moment that is painted from now on. */
function momentsPainted(): number[] {
    const moments: number[] = [];
    const set = WebGL2RenderingContext.prototype.uniform1f;
    vi.spyOn(WebGL2RenderingContext.prototype, "uniform1f").mockImplementation(
        function (this: WebGL2RenderingContext, place, moment) {
            moments.push(moment);
            set.call(this, place, moment);
        },
    );

    return moments;
}

/** Lets some milliseconds go by. */
const pass = (milliseconds: number): Promise<void> =>
    new Promise((done) => setTimeout(done, milliseconds));

test("a new speed goes on from the present moment, in the same picture", async () => {
    painted.length = 0;
    const moments = momentsPainted();
    await start("silk", 4);
    const canvas = layer.querySelector("canvas");
    await vi.waitFor(() => {
        expect(moments.at(-1)).toBeGreaterThan(12.5);
    });

    painter!.change({ effect: "silk", speed: 0 });
    const paused = moments.at(-1)!;
    expect(await framesOf(() => pass(150))).toBe(0);
    expect(moments.at(-1)).toBe(paused);

    moments.length = 0;
    painter!.change({ effect: "silk", speed: 1 });
    await vi.waitFor(() => {
        expect(moments.length).toBeGreaterThan(1);
    });
    // The time it stood still does not count.
    expect(Math.abs(moments[0]! - paused)).toBeLessThanOrEqual(0.1);
    expect(moments.at(-1)).toBeGreaterThan(moments[0]!);
    expect(layer.querySelector("canvas")).toBe(canvas);
    expect(painted).toEqual([true]);
});

test("new speeds one after another, as from a slider, never take it back", async () => {
    const moments = momentsPainted();
    await start("silk", 2);
    await vi.waitFor(() => {
        expect(moments.length).toBeGreaterThan(1);
    });
    // An input is handled later than the time its frame is given.
    const clock = performance.now.bind(performance);
    vi.spyOn(performance, "now").mockImplementation(() => clock() + 50);
    moments.length = 0;
    for (let change = 0; change < 5; change++) {
        painter!.change({ effect: "silk", speed: 2 + change / 100 });
        await new Promise(requestAnimationFrame);
    }

    expect(moments.length).toBeGreaterThan(1);
    expect(moments).toEqual([...moments].sort((one, other) => one - other));
});

test("a paused picture that gets another size is the same moment", async () => {
    const moments = momentsPainted();
    await start("silk", 4);
    await vi.waitFor(() => {
        expect(moments.at(-1)).toBeGreaterThan(12.5);
    });
    painter!.change({ effect: "silk", speed: 0 });
    const paused = moments.at(-1)!;
    moments.length = 0;
    layer.style.width = "120px";
    await vi.waitFor(() => {
        expect(moments).toEqual([paused]);
    });
});

test("a new effect takes the place of the other at the same moment, with no empty box", async () => {
    painted.length = 0;
    const moments = momentsPainted();
    await start("silk", 4);
    await vi.waitFor(() => {
        expect(moments.at(-1)).toBeGreaterThan(12.5);
    });
    painter!.change({ effect: "silk", speed: 0 });
    await new Promise(requestAnimationFrame);
    const paused = moments.at(-1)!;
    const canvas = layer.querySelector("canvas");
    moments.length = 0;

    painter!.change({ effect: "waves", speed: 0 });
    const waves = points();
    expect(moments).toEqual([paused]);
    painter!.change({ effect: "silk", speed: 0 });
    expect(points()).not.toEqual(waves);
    expect(layer.querySelector("canvas")).toBe(canvas);
    expect(painted).toEqual([true]);
});

test("a new effect the graphics card cannot link leaves the still colors", async () => {
    painted.length = 0;
    await start("silk");
    vi.spyOn(
        WebGL2RenderingContext.prototype,
        "getProgramParameter",
    ).mockReturnValue(false);
    painter!.change({ effect: "waves", speed: 0 });

    expect(layer.querySelector("canvas")).toBeNull();
    expect(painted).toEqual([true, false]);
});

test("a change while it is out of view starts nothing until it is back", async () => {
    const moments = momentsPainted();
    await start("silk", 1);
    layer.style.top = "-500px";
    await pass(200);
    expect(
        await framesOf(async () => {
            painter!.change({ effect: "waves", speed: 2 });
        }),
    ).toBe(0);
    const rested = moments.at(-1)!;

    layer.style.top = "0";
    await vi.waitFor(() => {
        expect(moments.at(-1)).toBeGreaterThan(rested);
    });
});

test("it stands still when the reader asks for reduced motion", async () => {
    const query = new EventTarget() as MediaQueryList;
    Object.assign(query, { matches: true });
    vi.spyOn(window, "matchMedia").mockReturnValue(query);
    expect(await framesOf(() => start("silk", 1))).toBe(0);

    Object.assign(query, { matches: false });
    expect(
        await framesOf(async () => {
            query.dispatchEvent(new Event("change"));
        }),
    ).toBeGreaterThan(0);
});

test("it rests while it is out of view", async () => {
    expect(
        await framesOf(async () => {
            await start("silk", 1);
            layer.style.top = "-500px";
            await new Promise((done) => setTimeout(done, 200));
        }),
    ).toBe(0);
});

test("the end takes the canvas away and tells so, and it can start again", async () => {
    painted.length = 0;
    await start("waves");
    painter?.stop();
    expect(layer.querySelector("canvas")).toBeNull();
    expect(painted).toEqual([true, false]);

    await start("waves");
    expect(layer.querySelectorAll("canvas")).toHaveLength(1);
});

test("a canvas the browser takes away comes back in view", async () => {
    painted.length = 0;
    await start("waves", 1);
    layer
        .querySelector("canvas")!
        .getContext("webgl2")!
        .getExtension("WEBGL_lose_context")!
        .loseContext();
    await vi.waitFor(() => {
        expect(layer.querySelector("canvas")).toBeNull();
    });
    layer.style.top = "-500px";
    await new Promise((done) => setTimeout(done, 100));
    layer.style.top = "0";
    await vi.waitFor(() => {
        expect(layer.querySelector("canvas")).not.toBeNull();
    });
    // So the still colors show while there is none.
    expect(painted).toEqual([true, false, true]);
});

test("without WebGL 2 there is no canvas and no message", async () => {
    const context = vi
        .spyOn(HTMLCanvasElement.prototype, "getContext")
        .mockReturnValue(null);
    const onChange = vi.fn();
    painter = paintBackground(layer, swatches, onChange);
    painter.change({ effect: "silk", speed: 1 });
    await vi.waitFor(() => {
        expect(context).toHaveBeenCalledWith("webgl2", { antialias: false });
    });

    expect(onChange).not.toHaveBeenCalled();
    expect(layer.querySelector("canvas")).toBeNull();
});

test("an effect the graphics card cannot link leaves the box as it is", async () => {
    const link = vi
        .spyOn(WebGL2RenderingContext.prototype, "getProgramParameter")
        .mockReturnValue(false);
    const onChange = vi.fn();
    painter = paintBackground(layer, swatches, onChange);
    painter.change({ effect: "silk", speed: 1 });
    await vi.waitFor(() => {
        expect(link).toHaveBeenCalled();
    });

    expect(onChange).not.toHaveBeenCalled();
    expect(layer.querySelector("canvas")).toBeNull();
});

test("without colors the canvas stays empty", async () => {
    const draws = vi.spyOn(WebGL2RenderingContext.prototype, "drawArrays");
    swatches.replaceChildren();
    await start("silk");

    // It has its size, so it was asked to paint.
    await vi.waitFor(() => {
        expect(layer.querySelector("canvas")!.height).toBe(
            Math.round(40 * devicePixelRatio),
        );
    });
    expect(draws).not.toHaveBeenCalled();
});

test("a new wish for motion does not start an effect out of view", async () => {
    const query = new EventTarget() as MediaQueryList;
    Object.assign(query, { matches: false });
    vi.spyOn(window, "matchMedia").mockReturnValue(query);
    await start("silk", 1);
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    layer.style.top = "-500px";
    await vi.waitFor(() => {
        expect(cancel).toHaveBeenCalled();
    });

    expect(
        await framesOf(async () => {
            query.dispatchEvent(new Event("change"));
        }),
    ).toBe(0);
});
