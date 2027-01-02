import { expect, test } from "vitest";
import { imageCropperDefinition } from "../image-cropper-definition.js";
import {
    fitCrop,
    moveCrop,
    quarterTurns,
    resizeCrop,
    rotatedFrame,
    viewOf,
    wholeCrop,
    zoomCrop,
    type CropType,
} from "../crop-geometry.js";
import fixture from "./image-cropper.fixture.json" with { type: "json" };

const middle: CropType = { x: 0.25, y: 0.25, width: 0.5, height: 0.5 };
const rounded = (crop: CropType): number[] =>
    [crop.x, crop.y, crop.width, crop.height].map(
        (part) => Math.round(part * 1000) / 1000,
    );

test("the generated schema matches the Definition", () => {
    expect(imageCropperDefinition.schema).toEqual(fixture.schema);
});

test("a turned picture covers its box, with the sides swapped near a quarter", () => {
    const size = { width: 400, height: 300 };

    expect(rotatedFrame(size, 0)).toEqual({ ...size, scale: 1 });
    expect(rotatedFrame(size, 90).width).toBe(300);
    expect(rotatedFrame(size, -90).scale).toBeCloseTo(1);
    expect(rotatedFrame(size, 180).width).toBe(400);
    expect(rotatedFrame({ width: 100, height: 100 }, 45).scale).toBeCloseTo(
        Math.SQRT2,
    );
    expect(quarterTurns(45)).toBe(0);
    expect(quarterTurns(-45)).toBe(0);
    expect(quarterTurns(46)).toBe(1);
    expect(quarterTurns(-135)).toBe(-1);
});

test("a crop takes the largest shape that fits and keeps its area when the shape changes", () => {
    const fit = (crop: CropType, ratio?: number, limit = 1): number[] =>
        rounded(fitCrop({ crop, ratio, limit }));

    expect(fit(wholeCrop, 2)).toEqual([0, 0.25, 1, 0.5]);
    expect(fit(wholeCrop, undefined, 0.5)).toEqual([0.25, 0.25, 0.5, 0.5]);
    expect(fit(middle, 1)).toEqual([0.25, 0.25, 0.5, 0.5]);
    expect(fit({ x: 0, y: 0, width: 0.4, height: 0.1 }, 1)).toEqual([
        0.1, 0, 0.2, 0.2,
    ]);
});

test("a moved crop stops at the sides", () => {
    expect(rounded(moveCrop(middle, 1, -1, wholeCrop))).toEqual([
        0.5, 0, 0.5, 0.5,
    ]);
});

test("a free handle stops at the sides and at the smallest size", () => {
    const resize = (
        handle: "nw" | "se" | "e",
        across: number,
        down: number,
    ): number[] =>
        rounded(
            resizeCrop({
                crop: middle,
                handle,
                across,
                down,
                bounds: wholeCrop,
                minimum: 0.1,
            }),
        );

    expect(resize("nw", -1, -1)).toEqual([0, 0, 0.75, 0.75]);
    expect(resize("nw", 1, 1)).toEqual([0.65, 0.65, 0.1, 0.1]);
    expect(resize("se", 1, 1)).toEqual([0.25, 0.25, 0.75, 0.75]);
    expect(resize("se", -1, -1)).toEqual([0.25, 0.25, 0.1, 0.1]);
    expect(resize("e", 0.1, 1)).toEqual([0.25, 0.25, 0.6, 0.5]);
});

test("a corner keeps the ratio at the edges and at the smallest size", () => {
    const resize = (
        handle: "nw" | "ne" | "se" | "sw",
        across: number,
        down: number,
    ): number[] =>
        rounded(
            resizeCrop({
                crop: middle,
                handle,
                across,
                down,
                bounds: wholeCrop,
                ratio: 2,
                minimum: 0.1,
            }),
        );

    // The room down allows more than the room across.
    expect(resize("se", 1, 0)).toEqual([0.25, 0.25, 0.75, 0.375]);
    expect(resize("nw", -1, 0)).toEqual([0, 0.375, 0.75, 0.375]);
    expect(resize("ne", -1, 1)).toEqual([0.25, 0.65, 0.2, 0.1]);
    expect(resize("sw", 0, 0.05)).toEqual([0.15, 0.25, 0.6, 0.3]);
});

test("zooming keeps the window on the screen and the view inside the frame", () => {
    const zoomed = zoomCrop({
        view: wholeCrop,
        crop: middle,
        zoom: 2,
        atX: 0.5,
        atY: 0.5,
    });

    expect(rounded(zoomed.view)).toEqual([0.25, 0.25, 0.5, 0.5]);
    expect(rounded(zoomed.crop)).toEqual([0.375, 0.375, 0.25, 0.25]);
    const back = zoomCrop({ ...zoomed, zoom: 1, atX: 1, atY: 0 });
    expect(rounded(back.view)).toEqual([0, 0, 1, 1]);
    expect(rounded(back.crop)).toEqual(rounded(middle));
    expect(rounded(viewOf({ x: 0, y: 1 }, middle, 2))).toEqual([
        0.25, 0.25, 0.5, 0.5,
    ]);
});
