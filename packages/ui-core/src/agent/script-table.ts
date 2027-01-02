/**
 * The table commands of a line script: `cell`, `row` and `col`.
 */

import type { PageDocumentType } from "../page/page-document.js";
import type { PageChangeType } from "./change-page.js";
import { nodeAt } from "./outline.js";
import { takeTargetId } from "./script-target.js";
import {
    rejectLeftoverWords,
    readPlainText,
    splitRow,
    withoutComma,
} from "./script-text.js";

/**
 * A table command as one update of `columns` and `rows`.
 */
export function readTableCommand(input: {
    readonly document: PageDocumentType;
    readonly command: string;
    readonly rest: string[];
}): PageChangeType[] {
    const { document, command, rest } = input;
    const id = takeTargetId(document, rest);
    const node = nodeAt(document, id);
    if (!holdsRows(node.type, node.props)) {
        throw new Error(`${id} is a ${node.type}, not a Table`);
    }

    /** A copy of a text-list Prop of the Table, empty when it has none. */
    const textListOf = (prop: string): string[] => [
        ...((node.props[prop] as readonly string[] | undefined) ?? []),
    ];
    const columns = textListOf("columns");
    let rows = textListOf("rows");
    const width = columns.length;
    // A short last row is filled, so every value stays under its column.
    while (rows.length % width > 0) rows.push("");

    if (command === "cell") {
        const row = rowIndexOf(rows, width, rest.shift());
        if (rest.length === 0) throw new Error("cell needs column=value");
        const written = new Set<number>();
        for (const pair of rest) {
            const cut = pair.indexOf("=");
            if (cut < 1) throw new Error(`${pair} is not column=value`);
            const column = columnIndexOf(
                columns,
                readPlainText(pair.slice(0, cut)),
            );
            if (written.has(column)) {
                throw new Error(`${columns[column]} is written twice`);
            }
            written.add(column);
            rows[row * width + column] = readPlainText(
                withoutComma(pair.slice(cut + 1)),
            );
        }
    } else if (command === "row" && rest[0] === "add") {
        // A cell with this text is written `"first"`.
        const [, mark] = rest;
        const first = mark === "first" || mark === "[first]";
        const cells = rest.slice(first ? 2 : 1).join(" ");
        const values = splitRow(cells).map(readPlainText);
        if (values.length !== width) {
            throw new Error(`the row has ${values.length} cells, not ${width}`);
        }
        rows.splice(first ? 0 : rows.length, 0, ...values);
    } else if (command === "row" && rest[0] === "drop") {
        rejectLeftoverWords(rest.slice(2));
        rows.splice(rowIndexOf(rows, width, rest[1]) * width, width);
    } else if (rest[0] === "drop") {
        rejectLeftoverWords(rest.slice(2));
        const column = columnIndexOf(columns, readPlainText(rest[1] ?? ""));
        rows = rows.filter((_, at) => at % width !== column);
        columns.splice(column, 1);
    } else {
        throw new Error(
            `${command} takes ${command === "row" ? "add or " : ""}drop`,
        );
    }

    return [{ op: "update", id, props: { columns, rows } }];
}

/**
 * Whether a Node holds rows of cells: a Table, or another Component with the
 * lists `columns` and `rows`, such as a Chart.
 */
export function holdsRows(
    type: string,
    props: Readonly<Record<string, unknown>>,
): boolean {
    return (
        type === "Table" ||
        (Array.isArray(props["columns"]) && Array.isArray(props["rows"]))
    );
}

/**
 * The index of the one row whose first cell is `word`. When no row
 * starts with it, the one row that holds it in another cell.
 */
function rowIndexOf(
    rows: readonly string[],
    width: number,
    word: string | undefined,
): number {
    if (word === undefined) throw new Error("needs the first cell of a row");
    const key = readPlainText(withoutComma(word));
    const held = rows.flatMap((cell, at) =>
        width > 0 && cell === key ? [at] : [],
    );
    const first = held.filter((at) => at % width === 0);
    const found = new Set(
        (first.length > 0 ? first : held).map((at) => Math.floor(at / width)),
    );
    if (found.size !== 1) {
        throw new Error(`${found.size} rows hold ${JSON.stringify(key)}`);
    }

    return [...found][0] as number;
}

/**
 * The index of the one column named `name`. When none has it in the same
 * letter case, the one that has it in another.
 */
function columnIndexOf(columns: readonly string[], name: string): number {
    const held = columns.flatMap((column, at) =>
        column.toLowerCase() === name.toLowerCase() ? [at] : [],
    );
    const exact = held.filter((at) => columns[at] === name);
    const found = exact.length > 0 ? exact : held;
    if (found.length !== 1) {
        throw new Error(
            `${found.length} columns are named ${JSON.stringify(name)}; the columns are ${JSON.stringify(columns)}`,
        );
    }

    return found[0] as number;
}
