import { expect, test } from "vitest";
import {
    getCodeDiffBlocks,
    toOneColumn,
    type CodeDiffBlockType,
    type CodeDiffInputType,
    type CodeDiffSideType,
} from "../code-diff-lines.js";

/** Compares two texts, or reads a patch, with the usual settings. */
function blocksOf(input: Partial<CodeDiffInputType>): CodeDiffBlockType[] {
    return getCodeDiffBlocks({
        before: "",
        after: "",
        language: "ts",
        contextLines: 3,
        ignoreWhitespace: false,
        ...input,
    });
}

/** Writes the line of a side as it was. */
const textOf = (side: CodeDiffSideType | undefined): string =>
    (side?.pieces ?? []).map(({ text }) => text).join("");

/** Writes each block as its type, its number of lines and how many it has. */
const shapeOf = (blocks: readonly CodeDiffBlockType[]) =>
    blocks.map(({ type, count, rows }) => [type, count, rows.length]);

test("a replaced line has the colors of its language, and marks what differs", () => {
    const [block] = blocksOf({ before: "const a = 1;", after: "const a = 2;" });
    const [row] = block?.rows ?? [];
    const changed = (side: CodeDiffSideType | undefined) =>
        side?.pieces
            .filter(({ isChanged }) => isChanged)
            .map(({ text, kind }) => [text, kind]);

    expect(row?.type).toBe("change");
    expect(textOf(row?.first)).toBe("const a = 1;");
    expect(textOf(row?.second)).toBe("const a = 2;");
    expect(row?.first?.pieces[0]).toEqual({
        text: "const",
        kind: "keyword",
        isChanged: false,
    });
    expect(changed(row?.first)).toEqual([["1", "number"]]);
    expect(changed(row?.second)).toEqual([["2", "number"]]);
});

test("an added and a removed line have one side, with nothing marked in it", () => {
    const [added] = blocksOf({ before: "a\n", after: "a\nb\n" });
    const [removed] = blocksOf({ before: "a\nb\n", after: "a\n" });

    expect(added?.rows[1]?.first).toBeUndefined();
    expect(added?.rows[1]?.second?.lineNumber).toBe(2);
    expect(added?.rows[1]?.second?.pieces[0]?.isChanged).toBe(false);
    expect(removed?.rows[1]?.second).toBeUndefined();
    expect(removed?.rows[1]?.first?.lineNumber).toBe(2);
});

test("a carriage return that is not part of a line end stays in the line", () => {
    const [block] = blocksOf({ before: "a\r\r\nb", after: "a\r\r\nc" });

    expect(textOf(block?.rows[0]?.first)).toBe("a\r");
    expect(block?.rows[0]?.first?.pieces.at(-1)?.kind).toBe("plain");
});

test("unchanged lines far from a change fold into a gap, but not one alone", () => {
    const lines = Array.from(
        { length: 12 },
        (_, line) => `line${String(line)}`,
    );
    const after = lines
        .map((line) => (line === "line5" ? "changed" : line))
        .join("\n");
    const before = lines.join("\n");

    expect(shapeOf(blocksOf({ before, after, contextLines: 1 }))).toEqual([
        ["gap", 4, 4],
        ["lines", 3, 3],
        ["gap", 5, 5],
    ]);
    // The first line and the last are alone beyond the context.
    expect(
        shapeOf(
            blocksOf({
                before,
                after: lines
                    .map((line) => (line === "line2" ? "x" : line))
                    .join("\n"),
                contextLines: 1,
            }),
        ),
    ).toEqual([
        ["lines", 4, 4],
        ["gap", 8, 8],
    ]);
});

test("with `ignoreWhitespace` lines that differ in spaces are the same", () => {
    const input = { before: "a=1", after: "  a = 1" };

    expect(blocksOf(input)[0]?.rows[0]?.type).toBe("change");
    expect(
        blocksOf({ ...input, ignoreWhitespace: true })[0]?.rows[0]?.type,
    ).toBe("equal");
});

test("the lines a patch leaves out are gaps with no rows", () => {
    const patch = [
        "--- a/x.ts",
        "+++ b/x.ts",
        "@@ -2 +2 @@",
        "-a",
        "+b",
        "@@ -7,0 +8 @@",
        "+c",
        "@@ -9 +11 @@",
        "-d",
        "+e",
    ].join("\n");

    expect(shapeOf(blocksOf({ patch }))).toEqual([
        ["gap", 1, 0],
        ["lines", 1, 1],
        // A hunk that only adds names the line before it.
        ["gap", 5, 0],
        ["lines", 1, 1],
        ["gap", 1, 0],
        ["lines", 1, 1],
    ]);
});

test("the patch of a new file has no gap, and a text that is no patch has nothing", () => {
    expect(
        shapeOf(
            blocksOf({ patch: "--- /dev/null\n+++ b/x\n@@ -0,0 +1 @@\n+a" }),
        ),
    ).toEqual([["lines", 1, 1]]);
    expect(blocksOf({ patch: "not a patch" })).toEqual([]);
});

test("one column has the removed lines of a change before the added ones", () => {
    const [block] = blocksOf({
        before: "one\ntwo\nsame\nthree",
        after: "uno\ndos\nsame\ntres",
    });

    expect(
        toOneColumn(block?.rows ?? []).map(({ type, first, second }) => [
            type,
            textOf(second ?? first),
        ]),
    ).toEqual([
        ["delete", "one"],
        ["delete", "two"],
        ["insert", "uno"],
        ["insert", "dos"],
        ["equal", "same"],
        ["delete", "three"],
        ["insert", "tres"],
    ]);
});
