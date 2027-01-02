/**
 * The maths of the ImageCropper. A rectangle is in shares of the frame: the
 * picture as it is turned, from 0 to 1 across and down.
 */

import { clamp } from "@sgx4u/number";

/** A rectangle in shares of the frame. */
export type CropType = {
    /** Its left side. */
    readonly x: number;
    /** Its top side. */
    readonly y: number;
    /** Its width. */
    readonly width: number;
    /** Its height. */
    readonly height: number;
};

/** A side or a corner of a crop, such as `n` or `se`. */
export type CropHandleType = "n" | "e" | "s" | "w" | "ne" | "se" | "sw" | "nw";

/** A picture that is turned: the box it fills, and how it fills it. */
export type CropFrameType = {
    /** The width of the box, in pixels of the picture. */
    readonly width: number;
    /** The height of the box. */
    readonly height: number;
    /** How much the picture grows so that no corner of the box is empty. */
    readonly scale: number;
};

/** The whole frame. */
export const wholeCrop: CropType = { x: 0, y: 0, width: 1, height: 1 };

/** Holds a number between two others. */
function held(value: number, lower: number, upper: number): number {
    return clamp({ value, lower, upper: Math.max(lower, upper) }) as number;
}

/**
 * Gives the quarter turns nearest to an angle. Half way goes toward zero, so 45
 * degrees is still no turn.
 *
 * @example
 * quarterTurns(100); // 1
 */
export function quarterTurns(rotation: number): number {
    return Math.sign(rotation) * Math.ceil(Math.abs(rotation) / 90 - 0.5) || 0;
}

/**
 * Gives the box of a picture turned by `rotation` degrees. It has the size of
 * the picture, with the sides swapped near a quarter turn, and the picture grows
 * until it covers the box.
 *
 * @example
 * rotatedFrame({ width: 400, height: 300 }, 90); // 300 by 400, scale 1
 */
export function rotatedFrame(
    size: { readonly width: number; readonly height: number },
    rotation: number,
): CropFrameType {
    const quarter = quarterTurns(rotation);
    const swapped = quarter % 2 !== 0;
    const width = swapped ? size.height : size.width;
    const height = swapped ? size.width : size.height;
    const rest = (Math.abs(rotation - quarter * 90) * Math.PI) / 180;
    const cos = Math.cos(rest);
    const sin = Math.sin(rest);
    const scale = Math.max(
        (width * cos + height * sin) / width,
        (width * sin + height * cos) / height,
    );

    return { width, height, scale };
}

/**
 * Makes a crop fit: at most `limit` wide and high, inside the frame, and of the
 * ratio of width to height, both in shares, when one is given. It keeps the
 * middle and, as far as it fits, the area.
 *
 * @example
 * fitCrop({ crop: wholeCrop, ratio: 0.5, limit: 1 });
 */
export function fitCrop({
    crop,
    ratio,
    limit,
}: {
    /** The crop. */
    readonly crop: CropType;
    /** The width over the height, in shares, or `undefined` for any. */
    readonly ratio: number | undefined;
    /** The largest width and height. */
    readonly limit: number;
}): CropType {
    let { width, height } = crop;
    if (ratio !== undefined && Math.abs(width / height - ratio) > 1e-6) {
        const area = width * height;
        width = Math.sqrt(area * ratio);
        height = width / ratio;
    }
    const shrink = Math.min(1, limit / width, limit / height);
    width *= shrink;
    height *= shrink;

    return {
        x: held(crop.x + (crop.width - width) / 2, 0, 1 - width),
        y: held(crop.y + (crop.height - height) / 2, 0, 1 - height),
        width,
        height,
    };
}

/**
 * Moves a crop, up to the sides of `bounds`.
 *
 * @example
 * moveCrop(crop, 0.1, 0, wholeCrop);
 */
export function moveCrop(
    crop: CropType,
    across: number,
    down: number,
    bounds: CropType,
): CropType {
    return {
        ...crop,
        x: held(
            crop.x + across,
            bounds.x,
            bounds.x + bounds.width - crop.width,
        ),
        y: held(
            crop.y + down,
            bounds.y,
            bounds.y + bounds.height - crop.height,
        ),
    };
}

/**
 * Moves a side or a corner of a crop by shares of the frame. The crop stays
 * inside `bounds` and keeps at least `minimum` in width and height.
 *
 * With a `ratio` the handle is a corner: the opposite corner stays, and the
 * axis that moves further decides the size.
 *
 * @example
 * resizeCrop({ crop, handle: "se", across: 0.1, down: 0, bounds: wholeCrop, minimum: 0.1 });
 */
export function resizeCrop({
    crop,
    handle,
    across,
    down,
    bounds,
    ratio,
    minimum,
}: {
    /** The crop before the move. */
    readonly crop: CropType;
    /** What is moved. */
    readonly handle: CropHandleType;
    /** How far to the right. */
    readonly across: number;
    /** How far down. */
    readonly down: number;
    /** What the crop stays inside. */
    readonly bounds: CropType;
    /** The width over the height, in shares, to keep. */
    readonly ratio?: number | undefined;
    /** The smallest width and height. */
    readonly minimum: number;
}): CropType {
    const west = handle.includes("w");
    const north = handle.includes("n");
    const right = crop.x + crop.width;
    const bottom = crop.y + crop.height;
    if (ratio === undefined) {
        const x = west
            ? held(crop.x + across, bounds.x, right - minimum)
            : crop.x;
        const y = north
            ? held(crop.y + down, bounds.y, bottom - minimum)
            : crop.y;
        const end = handle.includes("e")
            ? held(right + across, x + minimum, bounds.x + bounds.width)
            : right;
        const low = handle.includes("s")
            ? held(bottom + down, y + minimum, bounds.y + bounds.height)
            : bottom;

        return { x, y, width: end - x, height: low - y };
    }
    const wider = west ? -across : across;
    const taller = (north ? -down : down) * ratio;
    const asked =
        crop.width + (Math.abs(wider) >= Math.abs(taller) ? wider : taller);
    const roomAcross = west
        ? right - bounds.x
        : bounds.x + bounds.width - crop.x;
    const roomDown = north
        ? bottom - bounds.y
        : bounds.y + bounds.height - crop.y;
    const width = Math.min(
        Math.max(asked, minimum, minimum * ratio),
        roomAcross,
        roomDown * ratio,
    );
    const height = width / ratio;

    return {
        x: west ? right - width : crop.x,
        y: north ? bottom - height : crop.y,
        width,
        height,
    };
}

/**
 * Gives the part of the frame that shows at a zoom: `1 / zoom` wide and high,
 * near `from`, inside the frame and around the crop.
 *
 * @example
 * viewOf({ x: 0, y: 0 }, crop, 2);
 */
export function viewOf(
    from: { readonly x: number; readonly y: number },
    crop: CropType,
    zoom: number,
): CropType {
    const size = 1 / zoom;
    /** Keeps the start of one axis around the crop and inside the frame. */
    const start = (value: number, at: number, length: number): number =>
        held(value, Math.max(0, at + length - size), Math.min(1 - size, at));

    return {
        x: start(from.x, crop.x, crop.width),
        y: start(from.y, crop.y, crop.height),
        width: size,
        height: size,
    };
}

/**
 * Zooms around a point of the area, in shares of it. The picture under the point
 * stays, and the crop keeps its place and size on the screen.
 *
 * @returns The new view and the new crop.
 *
 * @example
 * zoomCrop({ view: wholeCrop, crop, zoom: 2, atX: 0.5, atY: 0.5 });
 */
export function zoomCrop({
    view,
    crop,
    zoom,
    atX,
    atY,
}: {
    /** What shows now. */
    readonly view: CropType;
    /** The crop now. */
    readonly crop: CropType;
    /** The zoom to go to. */
    readonly zoom: number;
    /** The point, across the area. */
    readonly atX: number;
    /** The point, down the area. */
    readonly atY: number;
}): { readonly view: CropType; readonly crop: CropType } {
    const size = 1 / zoom;
    const factor = size / view.width;
    const x = held(view.x + atX * (view.width - size), 0, 1 - size);
    const y = held(view.y + atY * (view.height - size), 0, 1 - size);

    return {
        view: { x, y, width: size, height: size },
        crop: {
            x: x + (crop.x - view.x) * factor,
            y: y + (crop.y - view.y) * factor,
            width: crop.width * factor,
            height: crop.height * factor,
        },
    };
}
