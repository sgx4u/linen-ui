/**
 * Paints the effect of an `animated` Background on a canvas with WebGL 2.
 */

import {
    BACKGROUND_MAX_COLORS,
    backgroundFragmentShader,
    backgroundVertexShader,
    type BackgroundEffectType,
} from "./background-shaders.js";

/** Paints one moment, in seconds, with colors of four numbers from 0 to 1. */
type PaintType = (time: number, colors: readonly number[]) => void;

// The effects are soft, so more points than this cost work and show nothing.
const MAX_POINTS = 1_200_000;
// An effect starts in the middle of its motion, which is also its still picture.
const FIRST_MOMENT = 12;
const COLOR_CHECK_MS = 400;

/** Gives a function that paints on `canvas`, or nothing without WebGL 2. */
function painterOf(
    canvas: HTMLCanvasElement,
    effect: BackgroundEffectType,
): PaintType | undefined {
    const gl = canvas.getContext("webgl2", { antialias: false });
    if (!gl) return undefined;

    const program = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, backgroundVertexShader],
        [gl.FRAGMENT_SHADER, backgroundFragmentShader(effect)],
    ] as const) {
        const shader = gl.createShader(type) as WebGLShader;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;

    gl.useProgram(program);
    const [size, time, count, list] = ["size", "time", "count", "colors"].map(
        (name) => gl.getUniformLocation(program, name),
    ) as [
        WebGLUniformLocation,
        WebGLUniformLocation,
        WebGLUniformLocation,
        WebGLUniformLocation,
    ];

    return (moment, colors) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(size, canvas.width, canvas.height);
        gl.uniform1f(time, moment);
        gl.uniform1i(count, colors.length / 4);
        gl.uniform4fv(list, colors);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
}

/**
 * Gives a function that reads the background colors of elements as numbers from
 * 0 to 1. A one-pixel canvas turns any CSS color into them.
 */
function colorReader(): (elements: Iterable<Element>) => number[] {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", {
        willReadFrequently: true,
    }) as CanvasRenderingContext2D;

    return (elements) =>
        [...elements].slice(0, BACKGROUND_MAX_COLORS).flatMap((element) => {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = getComputedStyle(element).backgroundColor;
            context.fillRect(0, 0, 1, 1);

            return [...context.getImageData(0, 0, 1, 1).data].map(
                (part) => part / 255,
            );
        });
}

/** What a painter of a Background paints, and how fast. */
type SettingsType = {
    /** What it paints, such as `silk`. */
    readonly effect: BackgroundEffectType;
    /** How fast it moves: 1 is calm, and 0 stands still. */
    readonly speed: number;
};

/** What changes and ends the picture of a Background. */
export type BackgroundPainterType = {
    /** Starts to paint, or goes on from the present moment with new settings. */
    readonly change: (settings: SettingsType) => void;
    /** Ends it and takes the picture away. */
    readonly stop: () => void;
};

/**
 * Gives a painter of effects in `layer` with the background colors of the
 * `swatches`. It starts with the first `change`, and a later one keeps the
 * picture and its moment. It rests while the layer is out of view and shows one
 * still picture when the reader asks for reduced motion. `onChange` runs with
 * whether a picture is there. Without WebGL 2 it does nothing.
 *
 * @example
 * const painter = paintBackground(layer, swatches);
 * painter.change({ effect: "silk", speed: 1 });
 * @see {@link backgroundFragmentShader} The effects.
 */
export function paintBackground(
    layer: HTMLElement,
    swatches: Element,
    onChange?: (isPainted: boolean) => void,
): BackgroundPainterType {
    let settings: SettingsType = { effect: "silk", speed: 1 };
    let canvas: HTMLCanvasElement | undefined;
    const readColors = colorReader();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let paint: PaintType | undefined;
    let colors: readonly number[] = [];
    let moment = FIRST_MOMENT;
    let last = 0;
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;

    /** Paints this moment. */
    const show = (): void => {
        if (colors.length > 0) paint?.(moment, colors);
    };

    /** Moves on by the time since the last frame, and asks for the next one. */
    const move = (now: number): void => {
        // After a rest it goes on from where it was.
        moment += (Math.min(now - last, 100) / 1000) * settings.speed;
        last = now;
        show();
        frame = requestAnimationFrame(move);
    };

    /** Reads the colors again, which change with the Theme. */
    const checkColors = (): void => {
        const next = readColors(swatches.children);
        if (next.join() === colors.join()) return;

        colors = next;
        show();
    };

    /** Stops the motion and the check of the colors. */
    const rest = (): void => {
        cancelAnimationFrame(frame);
        frame = 0;
        clearInterval(timer);
    };

    /** Starts them again, the motion only when the reader allows it. */
    const run = (): void => {
        const isMoving = !reduced.matches && settings.speed !== 0;
        // A new start in each frame would leave no time to move.
        if (isMoving && frame !== 0) return;

        rest();
        checkColors();
        timer = setInterval(checkColors, COLOR_CHECK_MS);
        if (!isMoving) return;

        last = performance.now();
        frame = requestAnimationFrame(move);
    };

    const resize = new ResizeObserver(() => {
        // It watches only while there is a canvas.
        const target = canvas as HTMLCanvasElement;
        const { clientWidth: width, clientHeight: height } = layer;
        const scale = Math.min(
            devicePixelRatio,
            Math.sqrt(MAX_POINTS / Math.max(width * height, 1)),
        );
        target.width = Math.max(1, Math.round(width * scale));
        target.height = Math.max(1, Math.round(height * scale));
        show();
    });

    /** Drops the canvas and the memory of the graphics card it holds. */
    const drop = (): void => {
        rest();
        resize.disconnect();
        const old = canvas;
        canvas = paint = undefined;
        old?.getContext("webgl2")
            ?.getExtension("WEBGL_lose_context")
            ?.loseContext();
        old?.remove();
        onChange?.(false);
    };

    /** Makes a new canvas, and says whether it can paint. */
    const begin = (): boolean => {
        const next = document.createElement("canvas");
        paint = painterOf(next, settings.effect);
        if (!paint) return false;

        canvas = next;
        next.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        // A browser takes the oldest canvas away when a page has too many. This
        // one comes back when it is in view again.
        next.addEventListener("webglcontextlost", () => {
            if (canvas === next) drop();
        });
        layer.append(next);
        if (!reduced.matches) {
            next.animate([{ opacity: 0 }, { opacity: 1 }], 500);
        }
        resize.observe(layer);
        onChange?.(true);

        return true;
    };

    /** Runs the effect, with a new canvas when there is none. */
    const start = (): void => {
        if (canvas || begin()) run();
    };

    let inView = false;
    const view = new IntersectionObserver((entries) => {
        inView = (entries.at(-1) as IntersectionObserverEntry).isIntersecting;
        if (inView) start();
        else rest();
    });

    /** Follows the wish of the reader while the effect is in view. */
    const onMotionChange = (): void => {
        if (inView && paint) run();
    };
    reduced.addEventListener("change", onMotionChange);

    return {
        change(next) {
            const isOther = next.effect !== settings.effect;
            settings = next;
            if (canvas && isOther) {
                paint = painterOf(canvas, next.effect);
                if (paint) show();
                else drop();
            }
            if (inView) start();
            // Only the first time: it watches a layer once.
            view.observe(layer);
        },
        stop() {
            view.disconnect();
            reduced.removeEventListener("change", onMotionChange);
            drop();
        },
    };
}
