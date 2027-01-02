/**
 * The styled Background's Definition. Its colors change with code, and the
 * pulse is CSS. Both stop when the reader asks for reduced motion. A `static`
 * and a `pattern` one never move, and an `animated` one is painted by
 * `background-paint`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Background's `variant` Prop. */
export type BackgroundVariantType = keyof typeof variantClasses;

/** A shape of a `static` Background, by its name. */
export type BackgroundShapeType = keyof typeof shapeClasses;

const baseClasses = "pointer-events-none relative size-full min-h-40 overflow-hidden";
const variantClasses = {
    "bg-gradient": "",
    pulse: "",
    // The blur of the shapes is a part of the size of the box.
    static: "@container-size",
    animated: "",
    pattern: "",
} as const;

const gradientClasses = {
    base: "absolute inset-0 transition-colors ease-linear motion-reduce:transition-none",
    variants: {
        // Each color fades out from its corner, and one corner stays empty.
        corner: {
            start: "mask-[linear-gradient(to_top_right,black,transparent_55%)]",
            end: "mask-[linear-gradient(to_bottom_left,black,transparent_50%)]",
            bottom: "mask-[radial-gradient(circle_at_90%_110%,black,transparent_60%)]",
        },
    },
};

/** The corner a color of a `bg-gradient` Background comes from. */
export type BackgroundCornerType = keyof typeof gradientClasses.variants.corner;

/** The corners of a `bg-gradient` Background, one for each color it shows. */
export const backgroundCorners: readonly BackgroundCornerType[] = [
    "start",
    "bottom",
    "end",
];

const circleClasses = {
    base: "absolute size-96 animate-pulse rounded-full blur-3xl transition-colors duration-1000 motion-reduce:animate-none motion-reduce:transition-none",
};

// Each has its form, its size and its turn. The blur melts small details, so
// they are all of a few big parts.
const shapeClasses = {
    petal: "h-4/5 w-1/2 -rotate-14 rounded-[0_100%_0_100%]",
    streak: "h-2/5 w-[90%] rotate-16 rounded-full",
    blob: "h-[110%] w-2/5 [clip-path:polygon(12%_4%,40%_0,58%_14%,54%_38%,84%_46%,100%_68%,90%_94%,56%_100%,18%_92%,0_62%,2%_26%)]",
    crescent: "h-[110%] w-3/5 rounded-full mask-[radial-gradient(circle_at_25%_15%,transparent_50%,black_51%)]",
    ring: "h-4/5 w-1/2 rounded-full mask-[radial-gradient(closest-side,transparent_55%,black_56%)]",
    arch: "h-3/5 w-1/2 rounded-t-full mask-[radial-gradient(50%_100%_at_50%_100%,transparent_55%,black_56%)]",
    wave: "h-3/5 w-[90%] [clip-path:polygon(0_30%,12%_14%,25%_8%,38%_14%,50%_30%,62%_46%,75%_52%,88%_46%,100%_30%,100%_70%,88%_86%,75%_92%,62%_86%,50%_70%,38%_54%,25%_48%,12%_54%,0_70%)]",
    wedge: "h-4/5 w-3/5 [clip-path:polygon(0_100%,100%_100%,100%_0)]",
    star: "h-full w-3/5 rotate-12 [clip-path:polygon(50%_0,64%_36%,100%_50%,64%_64%,50%_100%,36%_64%,0_50%,36%_36%)]",
    hourglass: "h-4/5 w-1/2 rotate-12 [clip-path:polygon(0_0,100%_0,58%_50%,100%_100%,0_100%,42%_50%)]",
} as const;

// One blur over all the shapes, so a shape may have any hard outline.
const shapesClasses = {
    base: "absolute inset-0 blur-[13cqmin]",
};

const backgroundClasses = {
    base: baseClasses,
    variants: { variant: variantClasses },
};

/**
 * The colors a `bg-gradient` Background goes through, without its own. It shows
 * three that follow each other, so neighbours go well together.
 */
export const backgroundColors: readonly string[] = [
    "bg-tone-7-light",
    "bg-tone-8-light",
    "bg-tone-10-light",
    "bg-tone-2-light",
];

/** The colors each circle of a `pulse` Background goes through. */
export const backgroundItemColors: readonly (readonly string[])[] = [
    ["bg-tone-8-light", "bg-tone-7-light", "bg-tone-9-light"],
    ["bg-tone-2-light", "bg-tone-1-light", "bg-tone-10-light"],
    ["bg-tone-4-light", "bg-tone-3-light", "bg-tone-5-light"],
    ["bg-tone-6-light", "bg-tone-7-light", "bg-tone-5-light"],
];

/** Where each circle of a `pulse` Background is. */
export const backgroundItemPositions: readonly string[] = [
    "top-1/4 left-1/4",
    "right-1/4 bottom-1/4",
    "top-1/3 right-1/4",
    "bottom-1/3 left-1/4",
];

/** The color of each shape of a `static` Background, without its own. */
export const backgroundShapeColors: readonly string[] = [
    "bg-tone-7-light",
    "bg-tone-8-light",
    "bg-tone-7-light",
    "bg-tone-8-light",
];

/** The colors of an `animated` Background, without its own. */
export const backgroundEffectColors: readonly string[] = [
    "bg-tone-10",
    "bg-tone-2",
    "bg-tone-9",
    "bg-tone-7",
];

/** Where each shape of a `static` Background is. */
export const backgroundShapePositions: readonly string[] = [
    "-bottom-1/4 -left-[12%]",
    "-top-1/5 -right-[10%]",
    "-right-[12%] -bottom-1/3",
    "-bottom-[45%] left-[8%]",
];

/** The shapes of a `static` Background, without your own. */
export const backgroundItemShapes: readonly BackgroundShapeType[] = [
    "petal",
    "streak",
    "blob",
    "crescent",
];

/** Gives an SVG tile as a CSS image. One number is both its sides. */
const tileOf = (
    size: number | readonly [number, number],
    content: string,
): string => {
    const [width, height] = typeof size === "number" ? [size, size] : size;

    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}">${content}</svg>`)}")`;
};

/**
 * Gives a tile of noise. `frequency` is how fine it is, and `alpha` is the share
 * of the noise and what is added to it.
 */
const noiseOf = (frequency: string, alpha: readonly [number, number]): string =>
    tileOf(
        240,
        `<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${String(alpha[0])} 0 0 0 ${String(alpha[1])}"/></filter><rect width="240" height="240" filter="url(#n)"/>`,
    );

/** The name of a texture of a `bg-gradient`, `static` or `animated` Background. */
export type BackgroundTextureType =
    "smooth" | "grain" | "watercolor" | "brushed" | "dots" | "lines";

// Each is a mask: it lets a little less of the color through at some points, so
// where there is no color there is no texture.
const textures: Readonly<Record<BackgroundTextureType, string | undefined>> = {
    smooth: undefined,
    grain: noiseOf(".8", [1.3, 0.15]),
    watercolor: noiseOf(".012", [1.2, 0.2]),
    brushed: noiseOf(".004 .22", [1.3, 0.1]),
    dots: tileOf(
        10,
        '<rect width="10" height="10" opacity=".55"/><circle cx="5" cy="5" r="2"/>',
    ),
    lines: tileOf(
        10,
        '<rect width="10" height="10" opacity=".6"/><g stroke="#000" stroke-width="2"><line x1="-2" y1="2" x2="2" y2="-2"/><line y1="10" x2="10"/><line x1="8" y1="12" x2="12" y2="8"/></g>',
    ),
};

/**
 * Gives a texture as a CSS `mask-image` for the colors of a `bg-gradient`
 * Background, the shapes of a `static` one or the effect of an `animated` one.
 * `smooth` has none.
 *
 * @example
 * backgroundTextureImage("grain");
 * @see {@link backgroundShapesClassName} The classes of the layer it goes on.
 */
export function backgroundTextureImage(
    texture: BackgroundTextureType,
): string | undefined {
    return textures[texture];
}

/** The name of a pattern of a `pattern` Background. */
export type BackgroundPatternType = keyof typeof patterns;

/** How large the parts of a pattern are. */
export type BackgroundPatternSizeType = keyof typeof patternScales;

/** Where a pattern fades out. */
export type BackgroundFadeType = keyof typeof patternClasses.variants.fade;

const patternScales = { xs: 0.5, sm: 0.75, md: 1, lg: 1.5, xl: 2 } as const;

/** Gives a tile of lines one pixel wide, at every size of the pattern. */
const linesOf = (width: number, height: number, path: string): string =>
    tileOf(
        [width, height],
        `<path d="${path}" fill="none" stroke="#000" stroke-linecap="square"/>`,
    );

/**
 * Gives a tile of a drawing with lines one pixel wide, at every size of the
 * pattern. It is drawn at the size of `lg`, which shows its inner lines well.
 */
const drawingOf = (
    width: number,
    height: number,
    scale: number,
    path: string,
): string => {
    const share = scale / patternScales.lg;

    return tileOf(
        [width * share, height * share],
        `<path d="${path}" transform="scale(${String(share)})" fill="none" stroke="#000" vector-effect="non-scaling-stroke"/>`,
    );
};

// Each draws one tile at a scale. A straight line is half a pixel from the edge
// of its tile, which keeps it sharp.
const patterns = {
    dots: (scale: number): string => {
        const size = 16 * scale;

        return tileOf(
            size,
            `<circle cx="${String(size / 2)}" cy="${String(size / 2)}" r="${String(Math.max(0.75, size / 13))}"/>`,
        );
    },
    grid: (scale: number): string => {
        const size = 24 * scale;

        return linesOf(
            size,
            size,
            `M.5 0V${String(size)}M0 .5H${String(size)}`,
        );
    },
    checker: (scale: number): string => {
        const size = 8 * scale;
        const half = String(size / 2);

        return tileOf(
            size,
            `<path d="M0 0H${half}V${half}H0zM${half} ${half}h${half}v${half}h-${half}z"/>`,
        );
    },
    stripes: (scale: number): string => {
        const size = 8 * scale;

        return linesOf(
            size,
            size,
            `M0 ${String(size)}L${String(size)} 0M-1 1L1-1M${String(size - 1)} ${String(size + 1)}l2-2`,
        );
    },
    hatch: (scale: number): string => {
        const size = 12 * scale;

        return linesOf(
            size,
            size,
            `M0 0L${String(size)} ${String(size)}M${String(size)} 0L0 ${String(size)}`,
        );
    },
    crosses: (scale: number): string => {
        const size = 24 * scale;
        // The middle of a pixel, near the middle of the tile.
        const middle = String(Math.floor(size / 2) + 0.5);
        const arm = String(size / 8);

        return linesOf(
            size,
            size,
            `M${middle} ${middle}h${arm}h-${String(size / 4)}M${middle} ${middle}v${arm}v-${String(size / 4)}`,
        );
    },
    plus: (scale: number): string => {
        const size = 20 * scale;
        // Two bars, each as wide as three times its height.
        const at = (middle: number): string =>
            `M${String(middle - 3 * scale)} ${String(middle - scale)}h${String(6 * scale)}v${String(2 * scale)}h-${String(6 * scale)}zM${String(middle - scale)} ${String(middle - 3 * scale)}h${String(2 * scale)}v${String(6 * scale)}h-${String(2 * scale)}z`;

        // The second one is between four of the first.
        return tileOf(size, `<path d="${at(size / 4)}${at((size * 3) / 4)}"/>`);
    },
    zigzag: (scale: number): string => {
        const size = 16 * scale;
        const low = String(size * 0.46);
        const high = String(size * 0.04);

        return linesOf(
            size,
            size / 2,
            `M0 ${low}L${String(size / 2)} ${high}L${String(size)} ${low}`,
        );
    },
    waves: (scale: number): string => {
        const size = 24 * scale;
        const middle = String(size / 4);

        return linesOf(
            size,
            size / 2,
            `M0 ${middle}Q${middle} 0 ${String(size / 2)} ${middle}T${String(size)} ${middle}`,
        );
    },
    lanterns: (scale: number): string =>
        drawingOf(
            48,
            48,
            scale,
            "M0 0C0 14 24 10 24 24S0 34 0 48M48 0C48 14 24 10 24 24S48 34 48 48M24-9C24-3 12-5 12 0S24 3 24 9C24 3 36 5 36 0S24-3 24-9M24 39C24 45 12 43 12 48S24 51 24 57C24 51 36 53 36 48S24 45 24 39M0 15C0 21-12 19-12 24S0 27 0 33C0 27 12 29 12 24S0 21 0 15M48 15C48 21 36 19 36 24S48 27 48 33C48 27 60 29 60 24S48 21 48 15",
        ),
    scales: (scale: number): string =>
        drawingOf(
            48,
            48,
            scale,
            "M0 0a24 24 0 0 0 48 0M12 0a12 12 0 0 0 24 0M-24 24a24 24 0 0 0 48 0a24 24 0 0 0 48 0M-12 24a12 12 0 0 0 24 0M36 24a12 12 0 0 0 24 0",
        ),
    petals: (scale: number): string => {
        const circle = "a24 24 0 0 0 48 0a24 24 0 0 0-48 0";

        return drawingOf(
            48,
            48,
            scale,
            `M0 24${circle}M-24 0${circle}M24 0${circle}M-24 48${circle}M24 48${circle}`,
        );
    },
    leaves: (scale: number): string =>
        drawingOf(
            32,
            48,
            scale,
            "M16 0c12 16 12 32 0 48c-12-16-12-32 0-48M16 16V48",
        ),
    diamonds: (scale: number): string =>
        drawingOf(
            48,
            48,
            scale,
            "M24 0L48 24L24 48L0 24ZM24 12L36 24L24 36L12 24Z",
        ),
    hexagons: (scale: number): string => {
        const width = 24 * scale;
        const height = 42 * scale;
        const x = String(width / 2);
        const y = (sixths: number): string => String((height * sixths) / 6);
        const right = String(width);

        return linesOf(
            width,
            height,
            `M${x} 0V${y(1)}L0 ${y(2)}V${y(4)}L${x} ${y(5)}V${y(6)}M${x} ${y(1)}L${right} ${y(2)}V${y(4)}L${x} ${y(5)}`,
        );
    },
    triangles: (scale: number): string =>
        drawingOf(
            48,
            84,
            scale,
            "M0 0H48L24 42ZM0 84L24 42L48 84M0 42H48M12 7H36L24 28ZM24 56L36 77H12ZM-12 35H12L0 14ZM36 35H60L48 14ZM-12 49H12L0 70ZM36 49H60L48 70Z",
        ),
    bricks: (scale: number): string => {
        const width = 32 * scale;
        const row = 12 * scale;
        const right = String(width);

        return linesOf(
            width,
            row * 2,
            `M0 .5H${right}M0 ${String(row + 0.5)}H${right}M.5 0V${String(row)}M${String(width / 2 + 0.5)} ${String(row)}v${String(row)}`,
        );
    },
    noise: (scale: number): string =>
        noiseOf(String(0.8 / scale), [2.4, -0.95]),
} as const;

const patternClasses = {
    base: "absolute inset-0",
    variants: {
        fade: {
            none: "",
            top: "mask-[linear-gradient(to_top,black,transparent)]",
            bottom: "mask-[linear-gradient(to_bottom,black,transparent)]",
            start: "mask-[linear-gradient(to_left,black,transparent)] rtl:mask-[linear-gradient(to_right,black,transparent)]",
            end: "mask-[linear-gradient(to_right,black,transparent)] rtl:mask-[linear-gradient(to_left,black,transparent)]",
            edges: "mask-[radial-gradient(closest-side,black_20%,transparent)]",
            center: "mask-[radial-gradient(closest-side,transparent_20%,black)]",
        },
    },
};

/** The names of the patterns a `pattern` Background can have. */
export const backgroundPatterns: readonly BackgroundPatternType[] = Object.keys(
    patterns,
) as BackgroundPatternType[];

/** The color of a `pattern` Background, without its own. */
export const backgroundPatternColor = "bg-muted-light";

/**
 * Gives a pattern as a CSS `mask-image`, which the color shows through. Its
 * lines are one pixel wide at every size.
 *
 * @example
 * backgroundPatternImage("grid", "lg");
 * @see {@link backgroundPatterns} The names.
 */
export function backgroundPatternImage(
    pattern: BackgroundPatternType,
    size: BackgroundPatternSizeType,
): string {
    return patterns[pattern](patternScales[size]);
}

/**
 * Gives the classes of the layer around a pattern, which fades it out.
 *
 * @example
 * backgroundPatternClassName("bottom");
 * @see {@link backgroundPatternImage} The pattern in it.
 */
export function backgroundPatternClassName(fade: BackgroundFadeType): string {
    return classNameOf(patternClasses, { fade });
}

/** The names of the shapes a `static` Background can have. */
export const backgroundShapes: readonly BackgroundShapeType[] = Object.keys(
    shapeClasses,
) as BackgroundShapeType[];

/** The Props of the Background: the source of their values and defaults. */
export const backgroundProps = {
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as BackgroundVariantType[],
        default: "bg-gradient",
    },
} as const;

/**
 * The Background: a box of soft colors, which takes no pointer events.
 */
export const backgroundDefinition: ComponentDefinitionType<
    typeof backgroundProps
> = /* @__PURE__ */ defineComponent({
    name: "Background",
    description: "A box of soft colors, which change or stand still, or of a small pattern that repeats.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: [],
    props: backgroundProps,
    classes: backgroundClasses,
});

/**
 * Gives the classes of a Background for one variant, without its color.
 *
 * @example
 * backgroundClassName("pulse");
 * @see {@link backgroundDefinition} The Definition of the Background.
 */
export function backgroundClassName(variant: BackgroundVariantType): string {
    return classNameOf(backgroundClasses, { variant });
}

/**
 * Gives the classes of one color of a `bg-gradient` Background, without the
 * color itself.
 *
 * @example
 * backgroundGradientClassName("start");
 * @see {@link backgroundColors} The colors without your own.
 */
export function backgroundGradientClassName(
    corner: BackgroundCornerType,
): string {
    return classNameOf(gradientClasses, { corner });
}

/**
 * Gives the classes of one blurred circle of a `pulse` Background, without its
 * color and its place.
 *
 * @example
 * backgroundCircleClassName();
 * @see {@link backgroundItemColors} The colors of the circles.
 */
export function backgroundCircleClassName(): string {
    return classNameOf(circleClasses);
}

/**
 * Gives the classes of the layer that blurs the shapes of a `static` Background.
 *
 * @example
 * backgroundShapesClassName();
 * @see {@link backgroundShapes} The forms of the shapes.
 */
export function backgroundShapesClassName(): string {
    return classNameOf(shapesClasses);
}

/**
 * Gives the classes of one shape of a `static` Background, by its name. Classes
 * of your own come back as they are.
 *
 * @example
 * backgroundShapeClassName("ring");
 * @see {@link backgroundShapes} The names.
 */
export function backgroundShapeClassName(shape: string): string {
    return Object.hasOwn(shapeClasses, shape)
        ? shapeClasses[shape as BackgroundShapeType]
        : shape;
}

/**
 * Gives the classes at `step` of a list of colors or places. It starts again
 * after the last.
 *
 * @example
 * backgroundStepClassName(backgroundColors, 5);
 * @see {@link backgroundColors} The colors without your own.
 */
export function backgroundStepClassName(
    list: readonly string[],
    step: number,
): string | undefined {
    return list[step % list.length];
}
