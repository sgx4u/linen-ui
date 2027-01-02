/** Reading and writing colors, and the space a color picker moves in. */

import {
    convertColor,
    createColorFromValues,
    formatColor as writeColor,
} from "@sgx4u/color";

/** A color as a picker shows it: its hue, how full and how bright it is. */
export type PickerColorType = {
    /** The hue, from 0 to 360. */
    readonly hue: number;
    /** How far it is from grey, from 0 to 1. */
    readonly saturation: number;
    /** How far it is from black, from 0 to 1. */
    readonly brightness: number;
    /** How much it covers what is behind it, from 0 to 1. */
    readonly alpha: number;
};

/** How a color is written in CSS. */
export type ColorFormatType = "hex" | "rgb" | "hsl";

/**
 * Reads a color written as `#rgb`, `#rrggbb`, `rgb()`, `hsl()`, `oklch()` or
 * `oklab()`, each with or without an alpha, or as a CSS color name. A hex may
 * leave out its `#`, as a person types it. Gives `undefined` for any other text.
 *
 * @example
 * parseColor("#ff0000");
 * // { hue: 0, saturation: 1, brightness: 1, alpha: 1 }
 * @see {@link formatColor}
 */
export function parseColor(text: string): PickerColorType | undefined {
    const written = text.trim();
    const values = convertColor({
        color: /^[\da-f]+$/i.test(written) ? `#${written}` : written,
        space: "hsv",
    });

    return (
        values && {
            hue: values.hue,
            saturation: values.saturation / 100,
            brightness: values.value / 100,
            alpha: values.alpha,
        }
    );
}

/**
 * Writes a color for CSS. The alpha is left out when the color covers what is
 * behind it.
 *
 * @example
 * formatColor({ hue: 0, saturation: 1, brightness: 1, alpha: 0.5 }, "rgb");
 * // "rgb(255 0 0 / 0.5)"
 * @see {@link parseColor}
 */
export function formatColor(
    color: PickerColorType,
    format: ColorFormatType,
): string {
    const { hue, saturation, brightness, alpha } = color;
    const values = {
        hue,
        saturation: saturation * 100,
        value: brightness * 100,
        alpha,
    };

    return writeColor({
        color: createColorFromValues({ space: "hsv", values }) as Exclude<
            ReturnType<typeof createColorFromValues>,
            undefined
        >,
        format,
    }) as string;
}

/** One color of a gradient, and where it is. */
export type GradientStopType = {
    /** The color, as CSS writes it. */
    readonly color: string;
    /** Its place on the way, from 0 to 100. */
    readonly position: number;
};

/** A gradient. */
export type GradientType = {
    /** Whether it goes along a line, out from the middle, or around it. */
    readonly type: "linear" | "radial" | "conic";
    /** Its direction in degrees, which a `radial` one does not have. */
    readonly angle: number;
    /** Its colors. */
    readonly stops: readonly GradientStopType[];
};

/**
 * Writes a gradient for CSS, with its colors in the order of their places.
 *
 * @example
 * gradientCss({
 *     type: "linear",
 *     angle: 90,
 *     stops: [
 *         { color: "#ff0000", position: 0 },
 *         { color: "#0000ff", position: 100 },
 *     ],
 * }); // "linear-gradient(90deg, #ff0000 0%, #0000ff 100%)"
 */
export function gradientCss({ type, angle, stops }: GradientType): string {
    const start = {
        linear: `${String(angle)}deg, `,
        radial: "",
        conic: `from ${String(angle)}deg, `,
    }[type];
    const places = [...stops]
        .sort((one, other) => one.position - other.position)
        .map(({ color, position }) => `${color} ${String(position)}%`);

    return `${type}-gradient(${start}${places.join(", ")})`;
}

/** The gradient a picker starts with, when it is given none. */
export const startGradient: GradientType = {
    type: "linear",
    angle: 90,
    stops: [
        { color: "#6366f1", position: 0 },
        { color: "#ec4899", position: 100 },
    ],
};

/** Reads one color of a gradient, whose place may be left out. */
function parseStop(
    text: string,
): { readonly color: string; readonly place: number | undefined } | undefined {
    const [, color, place] = /^(.*?)(?:\s+(-?[\d.]+)%)?$/.exec(
        text.trim(),
    ) as unknown as [string, string, string | undefined];
    if (parseColor(color) === undefined) return undefined;

    return { color, place: place === undefined ? undefined : Number(place) };
}

/**
 * Gives the colors of a gradient their places. Where they are left out, the first
 * is at 0, the last at 100, and the others are spread evenly between those around
 * them, as CSS does.
 */
function placeStops(
    stops: readonly NonNullable<ReturnType<typeof parseStop>>[],
): GradientStopType[] {
    const places = stops.map(({ place }) => place);
    places[0] ??= 0;
    places[places.length - 1] ??= 100;
    /** The last color so far that has a place. */
    let before = 0;

    return stops.map(({ color }, index) => {
        const given = places[index];
        if (given !== undefined) {
            before = index;

            return { color, position: given };
        }

        const after = places.findIndex(
            (place, at) => at > index && place !== undefined,
        );
        const start = places[before] as number;
        const share = (index - before) / (after - before);

        return {
            color,
            position: Math.round(
                start + ((places[after] as number) - start) * share,
            ),
        };
    });
}

/**
 * Reads a gradient written as `gradientCss` writes it: a kind, an angle in
 * degrees, and two colors or more with their places in percent. The angle and
 * the places may be left out. Gives `undefined` for any other text.
 *
 * @example
 * parseGradient("radial-gradient(red, blue)");
 * // { type: "radial", angle: 90, stops: [
 * //     { color: "red", position: 0 }, { color: "blue", position: 100 },
 * // ] }
 * @see {@link gradientCss}
 */
export function parseGradient(text: string): GradientType | undefined {
    const [, type, inside] =
        /^(linear|radial|conic)-gradient\(([\s\S]*)\)$/i.exec(text.trim()) ??
        [];
    if (type === undefined || inside === undefined) return undefined;

    const kind = type.toLowerCase() as GradientType["type"];
    // A comma inside a color, as in `rgb(1, 2, 3)`, parts nothing.
    const pieces = inside.split(/,(?![^(]*\))/);
    const [, degrees] =
        /^\s*(?:from\s+)?(-?[\d.]+)deg\s*$/i.exec(pieces[0] as string) ?? [];
    const written = degrees === undefined ? pieces : pieces.slice(1);
    const stops = written.map(parseStop).filter((stop) => stop !== undefined);
    if (stops.length < 2 || stops.length < written.length) return undefined;

    return {
        type: kind,
        // What CSS takes for a line without one is down. A radial one keeps an
        // angle for when it becomes another kind.
        angle:
            degrees === undefined
                ? { linear: 180, radial: 90, conic: 0 }[kind]
                : Number(degrees),
        stops: placeStops(stops),
    };
}

/**
 * Writes a color, or each color of a gradient, again in another format. A text
 * that is neither stays as it is.
 *
 * @example
 * formatColorValue("#ff000080", { format: "rgb", alpha: false });
 * // "rgb(255 0 0)"
 * @see {@link formatColor}
 */
export function formatColorValue(
    text: string,
    options: {
        /** How each color is written. */
        readonly format: ColorFormatType;
        /** Whether a color keeps its alpha. */
        readonly alpha: boolean;
    },
): string {
    const { format, alpha } = options;
    /** Writes one color again. */
    const write = (color: string): string => {
        const parsed = parseColor(color);
        if (parsed === undefined) return color;

        return formatColor(alpha ? parsed : { ...parsed, alpha: 1 }, format);
    };
    const gradient = parseGradient(text);
    if (gradient === undefined) return write(text);

    return gradientCss({
        ...gradient,
        stops: gradient.stops.map(({ color, position }) => ({
            color: write(color),
            position,
        })),
    });
}

/**
 * Gives the middle of the widest space of a gradient without a color, where a new
 * one has room.
 *
 * @example
 * emptiestPlace(startGradient.stops); // 50
 */
export function emptiestPlace(stops: readonly GradientStopType[]): number {
    const places = stops
        .map(({ position }) => position)
        .sort((one, other) => one - other);
    const spaces = places
        .slice(1)
        .map((place, index) => place - (places[index] as number));
    const widest = Math.max(...spaces);

    return Math.round((places[spaces.indexOf(widest)] as number) + widest / 2);
}
