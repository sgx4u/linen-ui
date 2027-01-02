import { expect, test } from "vitest";
import { createGlassLens } from "../glass-lens.js";

/** Draws a lens, and gives a function that reads how its image moves a pixel. */
async function lensOf(input: Parameters<typeof createGlassLens>[0]): Promise<{
    readonly scale: number;
    readonly at: (x: number, y: number) => readonly [number, number];
}> {
    const lens = createGlassLens(input);
    if (lens === null) throw new Error("The lens is missing");
    const image = new Image();
    image.src = lens.href;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d") as CanvasRenderingContext2D;
    context.drawImage(image, 0, 0);

    return {
        scale: lens.scale,
        at(x, y) {
            const [red = 0, green = 0] = context.getImageData(x, y, 1, 1).data;

            return [red - 128, green - 128];
        },
    };
}

test("the middle of a lens moves nothing, and each side shows what is further inside", async () => {
    const { at, scale } = await lensOf({ width: 200, height: 120, radius: 8 });

    expect(at(100, 60)).toEqual([0, 0]);
    expect(at(1, 60)[0]).toBeGreaterThan(60);
    expect(at(198, 60)[0]).toBeLessThan(-60);
    expect(at(100, 1)[1]).toBeGreaterThan(60);
    expect(at(100, 118)[1]).toBeLessThan(-60);
    expect(at(1, 60)[1]).toBe(0);
    expect(scale).toBeGreaterThan(10);
});

test("the bend gets weaker from the edge, and turns with a corner", async () => {
    const { at } = await lensOf({ width: 200, height: 120, radius: 8 });
    const bends = [4, 8, 12, 16, 20].map((x) => at(x, 60)[0]);

    expect(bends).toEqual([...bends].sort((a, b) => b - a));
    const [x, y] = at(8, 8);
    expect(x).toBe(y);
    expect(x).toBeGreaterThan(20);
});

test.each([
    { width: 20, height: 12, radius: 0 },
    { width: 90, height: 40, radius: 33554400 },
])(
    "a surface smaller than its edges or its corners has a lens",
    async (input) => {
        const { at } = await lensOf(input);

        expect(at(0, input.height / 2)[0]).toBeGreaterThan(0);
        expect(at(input.width - 1, input.height / 2)[0]).toBeLessThan(0);
    },
);

test("a surface without a size has no lens", () => {
    expect(createGlassLens({ width: 0, height: 40, radius: 8 })).toBeNull();
});

test("a lens as big as a screen is drawn in a moment", () => {
    const start = performance.now();
    createGlassLens({ width: 1600, height: 900, radius: 8 });
    const time = performance.now() - start;

    expect(time).toBeLessThan(500);
});
