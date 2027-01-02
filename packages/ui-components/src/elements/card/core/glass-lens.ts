/**
 * The lens of a `liquid` Card: how far its curved edge bends what is behind it,
 * as an image an SVG filter reads. It has no DOM work until it is called.
 */

/** What the filter of a glass surface needs. */
export type GlassLensType = {
    /** The image of the lens: red moves a pixel sideways, green up or down. */
    readonly href: string;
    /** The `scale` of the `feDisplacementMap` that reads the image. */
    readonly scale: number;
};

/** How much slower light is in glass than in air. */
const refractiveIndex = 1.5;
/** The width of the curved edge, in pixels. */
const edgeWidth = 22;
/** How thick the glass is where it is flat, in pixels. */
const thickness = 36;

/** How high the glass is at a part of its edge: a squircle, from 0 to 1. */
function heightAt(part: number): number {
    return (1 - (1 - part) ** 4) ** 0.25;
}

/**
 * How far the glass moves what is behind it, for each pixel from the outside of
 * its edge to the flat part. Light falls straight on the page, and bends once,
 * by the law of Snell.
 */
function bendsOf(width: number): readonly number[] {
    return Array.from({ length: Math.ceil(width) + 1 }, (_, pixel) => {
        // Off the ends, where the slope has no value.
        const part = Math.min(Math.max(pixel / width, 0.02), 0.999);
        const rise = heightAt(part + 0.001) - heightAt(part - 0.001);
        const angle = Math.atan(((rise / 0.002) * thickness) / width);
        const bent = Math.asin(Math.sin(angle) / refractiveIndex);

        return heightAt(part) * thickness * Math.tan(angle - bent);
    });
}

/**
 * Draws the lens of a glass surface with round corners. Its flat middle moves
 * nothing, and its edge shows what is further inside, as a convex glass does.
 *
 * @returns The lens, or `null` when the surface has no size.
 *
 * @example
 * createGlassLens({ width: 320, height: 180, radius: 8 });
 */
export function createGlassLens(input: {
    /** The width of the surface, in whole pixels. */
    readonly width: number;
    /** The height of the surface, in whole pixels. */
    readonly height: number;
    /** The radius of its corners, in pixels. */
    readonly radius: number;
}): GlassLensType | null {
    const { width, height } = input;
    const half = Math.min(width, height) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (half < 1 || context === null) return null;

    const edge = Math.min(edgeWidth, half);
    // The curve turns the corner in one sweep, also where the corner is sharp.
    const radius = Math.min(Math.max(input.radius, edge), half);
    const bends = bendsOf(edge);
    const most = Math.max(...bends);
    const image = context.createImageData(width, height);

    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            // From the middle of the nearest corner, or straight to the side.
            const fromX = x + 0.5 - width / 2;
            const fromY = y + 0.5 - height / 2;
            const cornerX = Math.max(Math.abs(fromX) - width / 2 + radius, 0);
            const cornerY = Math.max(Math.abs(fromY) - height / 2 + radius, 0);
            const distance = Math.hypot(cornerX, cornerY);
            const inside = Math.min(Math.max(radius - distance, 0), edge);
            const low = Math.floor(inside);
            const from = bends[low] as number;
            const to = bends[low + 1] ?? from;
            const bend =
                distance === 0 || inside >= edge
                    ? 0
                    : (from + (to - from) * (inside - low)) / most / distance;

            const at = (y * width + x) * 4;
            image.data[at] = 128 - Math.sign(fromX) * cornerX * bend * 127;
            image.data[at + 1] = 128 - Math.sign(fromY) * cornerY * bend * 127;
            image.data[at + 2] = 128;
            image.data[at + 3] = 255;
        }
    }
    context.putImageData(image, 0, 0);

    // A filter moves a pixel by half of its scale at most.
    return { href: canvas.toDataURL(), scale: most * 2 };
}

/**
 * Tells whether the browser can bend what is behind an element: only one built
 * on Chromium draws an SVG filter there. The others drop the whole
 * `backdrop-filter`, and nothing in CSS tells it.
 *
 * @example
 * if (canBendBackdrop()) createGlassLens({ width: 320, height: 180, radius: 8 });
 */
export function canBendBackdrop(): boolean {
    return /Chrom(e|ium)\//.test(navigator.userAgent);
}
