/** Draws the grid of a QR code as one SVG path. */

import type { QrCodeShapeType } from "./qr-code-definition.js";

/** The width of the three corner marks of every QR code, in modules. */
const markSize = 7;

/** Draws a square with round corners from its top corner, in modules. */
function roundSquare(input: {
    /** Where it starts. */
    readonly column: number;
    readonly row: number;
    /** How wide and how round it is. */
    readonly size: number;
    readonly radius: number;
}): string {
    const { column, row, size, radius } = input;
    const side = size - 2 * radius;
    const arc = `a${radius},${radius} 0 0 1 `;

    return `M${column + radius},${row}h${side}${arc}${radius},${radius}v${side}${arc}${-radius},${radius}h${-side}${arc}${-radius},${-radius}v${-side}${arc}${radius},${-radius}z`;
}

/**
 * Gives the path of the dark modules, one unit wide each, for `fill-rule`
 * `evenodd`. Dark squares beside each other are one shape, so no thin line shows
 * between them. `dots` draws a circle a module, and round corner marks.
 *
 * @example
 * qrCodePath({ modules: [[true, true], [false, true]], shape: "square" });
 * // "M0,0h2v1h-2zM1,1h1v1h-1z"
 */
export function qrCodePath(input: {
    /** The rows of the code: `true` is dark. */
    readonly modules: readonly (readonly boolean[])[];
    /** How a module is drawn. */
    readonly shape: QrCodeShapeType;
}): string {
    const { modules, shape } = input;
    const far = modules.length - markSize;
    let path = "";

    modules.forEach((cells, row) => {
        for (let column = 0; column < cells.length; column += 1) {
            if (!cells[column]) continue;

            if (shape === "square") {
                const start = column;
                while (cells[column + 1]) column += 1;
                const width = column - start + 1;
                path += `M${start},${row}h${width}v1h${-width}z`;
                continue;
            }

            const isMark =
                (row < markSize && (column < markSize || column >= far)) ||
                (row >= far && column < markSize);
            if (!isMark) {
                path += `M${column},${row + 0.5}a.45,.45 0 1 0 .9,0a.45,.45 0 1 0 -.9,0`;
            }
        }
    });
    if (shape === "square") return path;

    return [
        [0, 0],
        [far, 0],
        [0, far],
    ].reduce(
        (all, [column = 0, row = 0]) =>
            all +
            roundSquare({ column, row, size: 7, radius: 2 }) +
            roundSquare({
                column: column + 1,
                row: row + 1,
                size: 5,
                radius: 1.25,
            }) +
            roundSquare({
                column: column + 2,
                row: row + 2,
                size: 3,
                radius: 0.9,
            }),
        path,
    );
}
