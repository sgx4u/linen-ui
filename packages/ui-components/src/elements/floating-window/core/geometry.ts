/**
 * Where a FloatingWindow is and how large, inside its bounds. `x` is from the
 * start of the bounds, so a right to left page mirrors it.
 */

import { clamp } from "@sgx4u/number";

/** A place from the start and the top, and a size, in pixels. */
export type WindowRectType = {
    /** From the start of the bounds. */
    readonly x: number;
    /** From the top of the bounds. */
    readonly y: number;
    /** How wide. */
    readonly width: number;
    /** How high. */
    readonly height: number;
};

/** A width and a height, in pixels. */
export type WindowSizeType = {
    /** How wide. */
    readonly width: number;
    /** How high. */
    readonly height: number;
};

/** The space a window keeps from the edges of its bounds, in pixels. */
export const windowMargin = 8;

/** Under this width of its bounds a window has no place beside the page. */
const narrowWidth = 576;

/**
 * Gives where a window without a place of its own opens: near the start and the
 * top, or at the bottom of a phone, where the header of the page stays free.
 *
 * @example
 * startingPlace({ width: 375, height: 800 }); // { x: 24, y: 800 }
 * @see {@link fitRect} Moves it inside its bounds.
 */
export function startingPlace(bounds: WindowSizeType): {
    /** From the start of the bounds. */
    readonly x: number;
    /** From the top of the bounds. */
    readonly y: number;
} {
    return { x: 24, y: bounds.width < narrowWidth ? bounds.height : 24 };
}

/** Keeps a number between two bounds, or the lower one when they cross. */
function between(value: number, lower: number, upper: number): number {
    // Only `NaN` or crossed bounds give nothing, and neither gets this far.
    return clamp({ value, lower, upper: Math.max(lower, upper) }) as number;
}

/**
 * Fits a window into its bounds: no larger than them, no smaller than `minimum`
 * where there is room for that, and inside their margin.
 *
 * @example
 * fitRect(
 *     { x: 900, y: 0, width: 300, height: 200 },
 *     { width: 1000, height: 600 },
 *     { width: 240, height: 160 },
 * ); // { x: 692, y: 8, width: 300, height: 200 }
 * @see {@link resizeRect} Resizes a window by one of its edges.
 */
export function fitRect(
    rect: WindowRectType,
    bounds: WindowSizeType,
    minimum: WindowSizeType,
): WindowRectType {
    const room = {
        width: bounds.width - 2 * windowMargin,
        height: bounds.height - 2 * windowMargin,
    };
    const width = between(
        rect.width,
        Math.min(minimum.width, room.width),
        room.width,
    );
    const height = between(
        rect.height,
        Math.min(minimum.height, room.height),
        room.height,
    );

    return {
        x: between(rect.x, windowMargin, bounds.width - windowMargin - width),
        y: between(rect.y, windowMargin, bounds.height - windowMargin - height),
        width,
        height,
    };
}

/** Which edges move: `-1` the start or the top, `1` the other, `0` neither. */
export type WindowEdgesType = {
    /** Across. */
    readonly x: -1 | 0 | 1;
    /** Down. */
    readonly y: -1 | 0 | 1;
};

/** Resizes one axis: the edge that moves stops at the margin and the minimum. */
function resizeAxis(
    position: number,
    size: number,
    edge: -1 | 0 | 1,
    delta: number,
    bound: number,
    minimum: number,
): [position: number, size: number] {
    if (edge === 0) return [position, size];

    const end = position + size;
    if (edge === 1) {
        const room = bound - windowMargin - position;

        return [position, between(size + delta, Math.min(minimum, room), room)];
    }
    const room = end - windowMargin;
    const next = between(size - delta, Math.min(minimum, room), room);

    return [end - next, next];
}

/**
 * Resizes a window by some of its edges. The other edges stay where they are.
 * `dx` is toward the end.
 *
 * @example
 * resizeRect(
 *     { x: 100, y: 100, width: 300, height: 200 },
 *     { x: -1, y: 0 },
 *     -20,
 *     0,
 *     { width: 1000, height: 600 },
 *     { width: 240, height: 160 },
 * ); // { x: 80, y: 100, width: 320, height: 200 }
 * @see {@link fitRect} Fits a window into its bounds.
 */
export function resizeRect(
    rect: WindowRectType,
    edges: WindowEdgesType,
    dx: number,
    dy: number,
    bounds: WindowSizeType,
    minimum: WindowSizeType,
): WindowRectType {
    const [x, width] = resizeAxis(
        rect.x,
        rect.width,
        edges.x,
        dx,
        bounds.width,
        minimum.width,
    );
    const [y, height] = resizeAxis(
        rect.y,
        rect.height,
        edges.y,
        dy,
        bounds.height,
        minimum.height,
    );

    return { x, y, width, height };
}
