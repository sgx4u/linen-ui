"use client";

import { type JSX, useEffect, useRef } from "react";

/** A pixel of the picture is as large as so many of the screen. */
const PIXEL = 8;

/** The middle of a button in a corner is so far from both edges. */
const CORNER = 36;
/** How far the fade around such a button goes. */
const CORNER_FADE = 192;

/** So much of the cards shows through where they are hidden most. */
const SHOWN = 0.07;

/** Where the cards are out of focus: the same places that `draw` covers. */
const BLURRED = [
    "max(864px, 44vw) max(608px, 66vh) at 50% 50%",
    "320px 128px at 50% 100%",
    `${CORNER_FADE}px ${CORNER_FADE}px at calc(100% - ${CORNER}px) ${CORNER}px`,
    `${CORNER_FADE}px ${CORNER_FADE}px at calc(100% - ${CORNER}px) calc(100% - ${CORNER}px)`,
]
    .map((place) => `radial-gradient(${place}, #000 45%, #0000 75%)`)
    .join(", ");

/** Goes from 0 to 1 between two values, slowly at both ends. */
function ease(from: number, to: number, value: number): number {
    const part = Math.min(1, Math.max(0, (value - from) / (to - from)));

    return part * part * (3 - 2 * part);
}

/** Draws the fade in the color of the page, for the size of the window. */
function draw(canvas: HTMLCanvasElement): void {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const context = canvas.getContext("2d");
    if (context === null || width === 0 || height === 0) return;

    canvas.width = Math.ceil(width / PIXEL);
    canvas.height = Math.ceil(height / PIXEL);
    const picture = context.createImageData(canvas.width, canvas.height);
    const wide = Math.max(864, width * 0.44);
    const high = Math.max(608, height * 0.66);

    for (let row = 0; row < canvas.height; row += 1)
        for (let column = 0; column < canvas.width; column += 1) {
            const x = (column + 0.5) * PIXEL;
            const y = (row + 0.5) * PIXEL;
            // How much of the cards is left: the least behind the words, the
            // footer and the two buttons in the corners.
            const words = Math.hypot(
                (x - width / 2) / wide,
                (y - height / 2) / high,
            );
            const footer = Math.hypot(
                (x - width / 2) / 320,
                (y - height) / 128,
            );
            const edge = x - width + CORNER;
            const theme = Math.hypot(edge, y - CORNER) / CORNER_FADE;
            const pause = Math.hypot(edge, y - height + CORNER) / CORNER_FADE;
            const left =
                ease(0.5, 1, words) *
                ease(0.5, 1, footer) *
                ease(0.5, 1, theme) *
                ease(0.5, 1, pause);
            picture.data[(row * canvas.width + column) * 4 + 3] =
                255 * (1 - SHOWN) * (1 - left);
        }

    context.putImageData(picture, 0, 0);
    context.globalCompositeOperation = "source-in";
    context.fillStyle = getComputedStyle(canvas).color;
    context.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * Renders what hides the cards behind the words, all but a hint of them, out of
 * focus. It is a picture over them, and not a mask: a browser paints a mask
 * again and again while the cards move, and now and then shows a frame without
 * it. Only the blur has a mask, and under the picture that frame is not seen.
 */
export function Fade(): JSX.Element {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const node = canvas.current!;
        const update = (): void => draw(node);
        // The first call comes at once. The theme is a class of the page.
        const size = new ResizeObserver(update);
        const theme = new MutationObserver(update);
        size.observe(node);
        theme.observe(document.documentElement, {
            attributeFilter: ["class", "data-theme", "style"],
        });

        return () => {
            size.disconnect();
            theme.disconnect();
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
        >
            <div
                // It is too much work for a phone, where the hint is small.
                className="absolute inset-0 backdrop-blur-sm max-tablet:hidden"
                style={{ maskImage: BLURRED }}
            />
            <canvas
                ref={canvas}
                className="absolute inset-0 size-full text-background"
            />
        </div>
    );
}
