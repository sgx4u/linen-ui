/**
 * The lines a CodeDiff shows: the rows `@sgx4u/code` finds, in the colors of
 * their language, with the unchanged ones far from a change folded away.
 */

import {
    getDiffRows,
    getUnifiedDiffRows,
    parseUnifiedDiff,
    tokenizeCode,
    type CodeTokenKindType,
    type DiffRowSideType,
    type DiffRowType,
} from "@sgx4u/code";

/** A run of one line, with its color and whether it is part of the change. */
export type CodeDiffPieceType = {
    readonly text: string;
    readonly kind: CodeTokenKindType;
    /** Whether it is what differs in a line that was replaced. */
    readonly isChanged: boolean;
};

/** One line of one side. */
export type CodeDiffSideType = {
    /** The number of the line in its text, from 1. */
    readonly lineNumber: number;
    readonly pieces: readonly CodeDiffPieceType[];
};

/** The two sides of a line. A removed line has no second one, and an added line no first one. */
export type CodeDiffRowType = {
    readonly type: DiffRowType["type"];
    readonly first?: CodeDiffSideType | undefined;
    readonly second?: CodeDiffSideType | undefined;
};

/** Lines that are shown, or a gap for lines that are not. */
export type CodeDiffBlockType = {
    readonly type: "lines" | "gap";
    /** The rows. A gap in a patch has none, because the patch leaves them out. */
    readonly rows: readonly CodeDiffRowType[];
    /** How many lines it stands for. */
    readonly count: number;
};

/** What a CodeDiff compares: two texts, or a patch. */
export type CodeDiffInputType = {
    /** The code before the change. */
    readonly before: string;
    /** The code after the change. */
    readonly after: string;
    /** A patch, which replaces the two texts. */
    readonly patch?: string | undefined;
    /** The language of the code. */
    readonly language: string;
    /** How many unchanged lines stay beside a change. */
    readonly contextLines: number;
    /** Whether lines that differ only in their spaces are the same. */
    readonly ignoreWhitespace: boolean;
};

/**
 * Cuts a line where its color changes, and where the change starts and ends.
 */
function toPieces(
    { parts }: DiffRowSideType,
    tokens: ReturnType<typeof tokenizeCode>[number],
    isReplaced: boolean,
): CodeDiffPieceType[] {
    const pieces: CodeDiffPieceType[] = [];
    let index = 0;
    let used = 0;
    for (const part of parts) {
        let rest = part.text;
        while (rest !== "") {
            const token = tokens[index];
            const text = rest.slice(
                0,
                token === undefined ? rest.length : token.text.length - used,
            );
            pieces.push({
                text,
                kind: token?.type ?? "plain",
                isChanged: isReplaced && part.type !== "equal",
            });
            rest = rest.slice(text.length);
            used += text.length;
            if (used === token?.text.length) {
                index += 1;
                used = 0;
            }
        }
    }

    return pieces;
}

/** Gives rows that follow each other the colors of their language. */
function colorRows(
    rows: readonly DiffRowType[],
    language: string,
): CodeDiffRowType[] {
    /** The colored lines of one side, with the row of each. */
    const colorSide = (
        side: "first" | "second",
    ): Map<DiffRowType, CodeDiffSideType> => {
        const lines = rows.flatMap((row) => {
            const line = row[side];

            return line === undefined ? [] : [{ row, line }];
        });
        const tokens = tokenizeCode({
            code: lines
                .map(({ line }) => line.parts.map(({ text }) => text).join(""))
                .join("\n"),
            language,
        });

        return new Map(
            lines.map(({ row, line }, index) => [
                row,
                {
                    lineNumber: line.lineNumber,
                    pieces: toPieces(
                        line,
                        // `tokenizeCode` gives one list for each line.
                        tokens[index] as (typeof tokens)[number],
                        row.type === "change",
                    ),
                },
            ]),
        );
    };
    const first = colorSide("first");
    const second = colorSide("second");

    return rows.map((row) => ({
        type: row.type,
        first: first.get(row),
        second: second.get(row),
    }));
}

/** Folds the unchanged rows that are more than `contextLines` from a change. */
function foldRows(
    rows: readonly CodeDiffRowType[],
    contextLines: number,
): CodeDiffBlockType[] {
    const isNear = rows.map(() => false);
    rows.forEach(({ type }, index) => {
        if (type !== "equal")
            isNear.fill(
                true,
                Math.max(0, index - contextLines),
                index + contextLines + 1,
            );
    });
    const blocks: { type: "lines" | "gap"; rows: CodeDiffRowType[] }[] = [];
    rows.forEach((row, index) => {
        // One line takes as much room as the gap that would stand for it.
        const isShown =
            isNear[index] === true ||
            (isNear[index - 1] !== false && isNear[index + 1] !== false);
        const type = isShown ? "lines" : "gap";
        const last = blocks.at(-1);
        if (last?.type === type) last.rows.push(row);
        else blocks.push({ type, rows: [row] });
    });

    return blocks.map((block) => ({ ...block, count: block.rows.length }));
}

/**
 * Gives the lines a CodeDiff shows, from the top to the bottom.
 *
 * A patch is that of one file. The lines it leaves out are gaps with no rows.
 *
 * @example
 * getCodeDiffBlocks({
 *     before: "a = 1",
 *     after: "a = 2",
 *     language: "ts",
 *     contextLines: 3,
 *     ignoreWhitespace: false,
 * });
 */
export function getCodeDiffBlocks({
    before,
    after,
    patch,
    language,
    contextLines,
    ignoreWhitespace,
}: CodeDiffInputType): CodeDiffBlockType[] {
    if (patch === undefined)
        return foldRows(
            colorRows(
                getDiffRows({
                    first: before,
                    second: after,
                    ignoreWhitespace,
                }),
                language,
            ),
            contextLines,
        );

    const [file] = parseUnifiedDiff(patch);
    if (file === undefined) return [];

    let nextLine = 1;

    return getUnifiedDiffRows(file).flatMap((rows, index) => {
        // There is one list of rows for each hunk.
        const { oldStart, oldLines } = file.hunks[
            index
        ] as (typeof file.hunks)[number];
        // A hunk with no old line names the line before it.
        const start = oldLines === 0 ? oldStart + 1 : oldStart;
        const count = start - nextLine;
        nextLine = start + oldLines;
        const block = {
            type: "lines" as const,
            rows: colorRows(rows, language),
            count: rows.length,
        };

        return count > 0
            ? [{ type: "gap" as const, rows: [], count }, block]
            : [block];
    });
}

/**
 * Puts the removed lines of each change before its added ones, as one column
 * shows them.
 *
 * @example
 * toOneColumn([{ type: "change", first, second }]);
 * // [{ type: "delete", first }, { type: "insert", second }]
 */
export function toOneColumn(
    rows: readonly CodeDiffRowType[],
): CodeDiffRowType[] {
    const lines: CodeDiffRowType[] = [];
    let added: CodeDiffRowType[] = [];
    for (const { type, first, second } of rows) {
        if (type === "equal") {
            lines.push(...added, { type, first, second });
            added = [];
            continue;
        }
        if (first !== undefined) lines.push({ type: "delete", first });
        if (second !== undefined) added.push({ type: "insert", second });
    }

    return [...lines, ...added];
}
