/**
 * The path data of a signature: one `M` for each stroke, in a box of 600 by
 * 200.
 */

/** A place in the box of a signature. */
export type SignaturePointType = readonly [x: number, y: number];

/** A value of the SignaturePad's `penSize` Prop. */
export type SignaturePenSizeType = "sm" | "md" | "lg";

/** The box the strokes are kept in, whatever the size of the pad. */
export const signatureBox = { width: 600, height: 200 } as const;

/** The width of the line of each pen, in units of the box. */
export const signaturePenWidths: Readonly<
    Record<SignaturePenSizeType, number>
> = { sm: 2, md: 3.5, lg: 5.5 };

/** How far an arrow key moves the pen, in units of the box, and with Shift. */
const penSteps = { usual: 10, small: 2 } as const;

/** The way each arrow key moves the pen. */
const penKeys: Readonly<Record<string, SignaturePointType>> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
};

/**
 * Moves the pen by an arrow key, inside the box.
 *
 * @returns Its place, or `undefined` when the key is no arrow.
 *
 * @example
 * movePen([60, 150], { key: "ArrowRight", shiftKey: false }); // [70, 150]
 */
export function movePen(
    [x, y]: SignaturePointType,
    { key, shiftKey }: { readonly key: string; readonly shiftKey: boolean },
): SignaturePointType | undefined {
    const way = penKeys[key];
    if (way === undefined) return undefined;

    const step = shiftKey ? penSteps.small : penSteps.usual;

    return [
        Math.min(signatureBox.width, Math.max(0, x + way[0] * step)),
        Math.min(signatureBox.height, Math.max(0, y + way[1] * step)),
    ];
}

/** A number of path data, with at most one decimal. */
function short(value: number): string {
    return String(Math.round(value * 10) / 10);
}

/**
 * Draws one stroke through its points as a smooth line: a curve from each middle
 * of two points to the next, bent toward the point between them. One point is a
 * dot.
 *
 * @example
 * signatureStroke([[0, 0], [10, 0], [10, 10]]); // "M0 0Q10 0 10 5L10 10"
 */
export function signatureStroke(points: readonly SignaturePointType[]): string {
    const [first, ...rest] = points;
    if (first === undefined) return "";

    const start = `M${short(first[0])} ${short(first[1])}`;
    const last = rest[rest.length - 1];
    if (last === undefined) return `${start}l0 0`;

    const curves = rest.slice(0, -1).map(([x, y], index) => {
        const [nextX, nextY] = rest[index + 1] as SignaturePointType;

        return `Q${short(x)} ${short(y)} ${short((x + nextX) / 2)} ${short((y + nextY) / 2)}`;
    });

    return `${start}${curves.join("")}L${short(last[0])} ${short(last[1])}`;
}

/**
 * Takes the last stroke out of a signature.
 *
 * @returns The strokes left, or `null` when there is none.
 *
 * @example
 * undoStroke("M0 0l0 0M5 5l0 0"); // "M0 0l0 0"
 */
export function undoStroke(value: string | null): string | null {
    return value?.slice(0, Math.max(0, value.lastIndexOf("M"))) || null;
}

/** Keeps a text from ending the attribute it is put in. */
function attribute(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll('"', "&quot;")
        .replaceAll("<", "&lt;");
}

/**
 * Gives a signature as a standalone SVG text, to save as a file or to show
 * without the SignaturePad. `value` may come from a form, so it is escaped.
 *
 * @example
 * const svg = signatureToSvg(value, { penColor: "navy", background: "white" });
 */
export function signatureToSvg(
    value: string | null,
    {
        penColor = "#000",
        penSize = "md",
        background,
    }: {
        /**
         * The color of the line. The colors of the page do not reach a file, so
         * give a fixed one.
         * @defaultValue `"#000"`
         */
        readonly penColor?: string | undefined;
        /**
         * The width of the line: `sm`, `md` or `lg`.
         * @defaultValue `"md"`
         */
        readonly penSize?: SignaturePenSizeType | undefined;
        /** A color behind the line. Left out, nothing is behind it. */
        readonly background?: string | undefined;
    } = {},
): string {
    const { width, height } = signatureBox;
    const behind =
        background === undefined
            ? ""
            : `<rect width="100%" height="100%" fill="${attribute(background)}"/>`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(width)} ${String(height)}" width="${String(width)}" height="${String(height)}">${behind}<path d="${attribute(value ?? "")}" fill="none" stroke="${attribute(penColor)}" stroke-width="${String(signaturePenWidths[penSize])}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
