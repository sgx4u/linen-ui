/**
 * The script lines in a model answer, with remarks dropped.
 */

import type { DefinitionsByNameType } from "./outline.js";
import { indentOf, splitWords } from "./script-text.js";

/** One command line, with the lines under it. */
export type ScriptLineType = {
    /** How many characters of space the line starts with. */
    readonly indent: number;
    /** The line without its indent, with the Props written on under it. */
    text: string;
    /** The lines of its block as they are written, with their indent. */
    readonly block: string[];
    /** Its line number in the answer, from 1. */
    readonly number: number;
};

/** The script an answer holds. */
type ScriptType = {
    /** Its lines, up to a remark that has more script after it. */
    readonly lines: readonly ScriptLineType[];
    /** The number of the first script line after such a remark. */
    readonly parted?: number;
};

/** The first word of every line that is not a new Node. */
export const commandNames: ReadonlySet<string> = new Set([
    "set",
    "del",
    "move",
    "wrap",
    "add",
    "copy",
    "cell",
    "row",
    "col",
]);

/**
 * Whether `line` ends as a sentence, which a command does not. One such as
 * `Text text=Hello.`, with a Prop as its second word, is a Node.
 */
function isSentence(line: string): boolean {
    return /[.,:!?]$/.test(line) && !/^\S+ \w+=/.test(line);
}

/**
 * Whether `line`, which starts with no command, is still meant as script. A
 * row with ` | ` between its values is, and so is a line that is no heading
 * and is one of these:
 *
 * - a command in Markdown marks, such as "- `del b2`", with a Prop, an id, a
 *   type or a place as its second word, which `- set the label` has not
 * - a line that ends as a sentence only because the Prop after a Node or
 *   another Prop does, such as `update g1 label=Hot!`
 * - a line that is no sentence and starts with a quoted value, has a Prop, or
 *   has such a second word, as `delete b2` has, or is only an id
 *
 * An id is one the page holds, or one that looks like a generated id.
 */
function looksLikeScript(
    line: string,
    byName: DefinitionsByNameType,
    ids: ReadonlySet<string>,
): boolean {
    const words = splitWords(line.replace(/^(\d+[.)])?\W*|(`|\*\*)$/g, ""));
    const [first = "", second = ""] = words;
    /** Whether `word` starts as a Prop does, such as `label=`. */
    const isProp = (word: string): boolean => /^\w+=/.test(word);
    /** Whether `word` is a Prop, an id, a type, a match or a place. */
    const isScriptWord = (word = ""): boolean =>
        isProp(word) ||
        ids.has(word) ||
        byName.has(word.split(/[[:]/)[0] as string) ||
        /^([a-z]\d+|after|before|into)$/.test(word);

    if (line.includes(" | ")) return true;
    if (line.startsWith("#")) return false;
    if (commandNames.has(first)) {
        return isScriptWord(second.replace(/^`|[`.!?,:]+$/g, ""));
    }
    if (isSentence(line)) {
        return (
            isProp(words.at(-1) as string) &&
            isScriptWord(words.at(-2)) &&
            (isScriptWord(first) || isScriptWord(second))
        );
    }
    return (
        /^["'‘“]/.test(line) ||
        words.some(isProp) ||
        isScriptWord(second || first)
    );
}

/**
 * The lines of the script in an answer. Remarks and code fences are
 * dropped. A remark with script before and after it parts the script, and
 * `parted` is where it goes on. A comment line, which starts with `# ` or
 * `// `, parts nothing; a heading with more `#` does. A block under `add` or
 * `copy` may be written without its indent, and any other command goes on
 * over the indented lines under it. What is no remark is kept so the reader
 * can reject it: a Component name outside a block, a line that looks like
 * script, and one that ends inside a quoted value or a list.
 */
export function readScriptLines(
    text: string,
    byName: DefinitionsByNameType,
    ids: ReadonlySet<string>,
): ScriptType {
    const lines: ScriptLineType[] = [];
    let remarked = false;
    let inBlock = false;
    let unindented = false;
    let inRepeat = false;
    let valueOpen = false;
    // The indent of the last command: a script may be indented as a whole.
    let commandIndent = 0;
    const raw = text.split(/\r\n?|\n/);

    for (let at = 0; at < raw.length; at++) {
        const line = raw[at] as string;
        const trimmed = line.trim();
        // The rows of a repeat end with the code fence around them.
        if (trimmed.startsWith("```")) inRepeat = false;
        // A blank line, a fence, or a comment, which has no `|` as a row such
        // as `# of seats | 40` has.
        if (/^($|```|(#|\/\/)\s[^|]*$)/.test(trimmed)) continue;

        const first = splitWords(trimmed)[0] as string;
        const indent = indentOf(line);
        const indented = indent > commandIndent;
        const entry = { indent, text: trimmed, block: [], number: at + 1 };
        const isNode =
            byName.has(first.split("[")[0] as string) && !isSentence(trimmed);
        const afterBlank = raw[at - 1]?.trim() === "";
        const last = remarked ? undefined : lines.at(-1);

        if (!(indented && inBlock) && commandNames.has(first)) {
            if (remarked) return { lines, parted: at + 1 };
            inBlock = first === "add" || first === "copy";
            unindented = false;
            inRepeat = false;
            valueOpen = false;
            commandIndent = indent;
            lines.push(entry);
        } else if (
            inBlock &&
            (indented ||
                isNode ||
                first === "repeat" ||
                // A row of a repeat, or a line with Props: no remark.
                // Nor what a model says after its script and a blank line.
                (unindented &&
                    !(afterBlank && isSentence(trimmed)) &&
                    (inRepeat || trimmed.includes("="))) ||
                // A Component the catalog lacks, for the page to reject.
                (unindented && !afterBlank && /^[A-Z]\w*$/.test(trimmed)))
        ) {
            if (!indented) unindented = true;
            inRepeat ||= first === "repeat";
            last?.block.push(line);
        } else if (
            last !== undefined &&
            (/^(\w+|"[^"]*")=/.test(trimmed) ||
                (indented && !valueOpen && !isNode && !isSentence(trimmed)))
        ) {
            last.text += ` ${trimmed}`;
        } else if (isNode || looksLikeScript(trimmed, byName, ids)) {
            if (remarked) return { lines, parted: at + 1 };
            // No command starts so, and the reader rejects the script here.
            lines.push(entry);
            return { lines };
        } else {
            inBlock = false;
            // The rest of a value broken over two lines is no remark.
            remarked ||= lines.length > 0 && !valueOpen;
        }
        // A quote or a list left open takes in the word after it.
        valueOpen ||= splitWords(`${trimmed} x`).at(-1) !== "x";
    }

    return { lines };
}
