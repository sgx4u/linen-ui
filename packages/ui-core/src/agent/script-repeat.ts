/**
 * Expands `repeat` in an add block to ordinary Node lines.
 */

import type { DefinitionsByNameType } from "./outline.js";
import {
    otherQuotedValue,
    splitCells,
    indentOf,
    splitRow,
    readValue,
    splitWords,
    withoutComma,
    withoutOtherQuotes,
} from "./script-text.js";

/**
 * Replaces every `repeat` in `block` with the Nodes it copies. A row is
 * its values with ` | ` between them, or with spaces when it has one
 * value for each slot.
 */
export function expandRepeats(
    block: readonly string[],
    byName: DefinitionsByNameType,
): string[] {
    const out: string[] = [];
    // A value in double quotes, one in other quotes, or a bare one with a slot.
    const valuePattern = new RegExp(
        `(?<![^\\s=[,(|>])"(?:[^"\\\\]|\\\\.)*"|=(${otherQuotedValue.source}|(?!["[])\\S*\\$\\S*)`,
        "g",
    );

    for (let at = 0; at < block.length; at++) {
        const line = block[at] as string;
        const depth = indentOf(line);
        const [head, ...slots] = splitWords(line.trim());
        if (head !== "repeat") {
            out.push(line);
            continue;
        }

        if (new Set(slots).size < slots.length) {
            throw new Error("a repeat slot is written twice");
        }

        const inner = indentOf(block[at + 1] ?? "");
        if (inner <= depth) throw new Error("repeat needs a template under it");

        const template = [block[++at] as string];
        while (indentOf(block[at + 1] ?? "") > inner) {
            template.push(block[++at] as string);
        }

        const rows: string[] = [];
        /**
         * Whether `text` is a row of values: it has a `|`, or it is as deep as
         * the first row and its words are no new Node, no Prop and no other
         * `repeat`. A Component name alone or before a quoted value is a new
         * Node, and `Table service` is a value. After a first row, a Node name
         * or `repeat` at the indent of the template is a value too.
         */
        const isRow = (text: string): boolean => {
            const indent = indentOf(text);
            const words = splitWords(text.trim());
            const first = words[0] as string;
            const startsNode =
                first === "repeat" ||
                (byName.has(first.split("[")[0] as string) &&
                    (words.length === 1 || text.includes('"')));
            return (
                splitCells(text).length > 1 ||
                (indent === indentOf(rows[0] ?? text) &&
                    (slots.length === 1 || words.length === slots.length) &&
                    !words.some((word) => /^\w+=/.test(word)) &&
                    (!startsNode || (rows.length > 0 && indent === inner)))
            );
        };
        while (block[at + 1] !== undefined && isRow(block[at + 1] as string)) {
            rows.push(block[++at] as string);
        }
        if (rows.length === 0) {
            throw new Error("repeat needs rows under its template");
        }

        if (indentOf(block[at + 1] ?? "") > depth) {
            throw new Error("a Node after the rows of a repeat goes at the indent of the repeat");
        }

        const filled = new Set<string>();
        for (const row of rows) {
            const values = slots.length === 1 ? splitCells(row) : splitRow(row);
            if (values.length !== slots.length) {
                throw new Error(
                    `a repeat row has ${values.length} values for ${slots.length} slots: ${row.trim()}`,
                );
            }
            /** This row's value for a slot, `n` or `{n}`; throws for an unknown one. */
            const slotValue = (written: string): unknown => {
                const name = written.replace(/[{}]/g, "");
                const index = slots.indexOf(name);
                filled.add(name);
                if (index >= 0) return readValue(values[index] as string);
                // `$19` is a price, unless a slot has that name.
                if (/^\d/.test(name)) return `$${name}`;
                throw new Error(`repeat has no slot $${name}`);
            };
            /** `text` with the value of each slot in it, as `write` gives it. */
            const fill = (
                text: string,
                write: (value: unknown) => string,
            ): string =>
                text.replace(/\$(\{\w+\}|\w+)/g, (_, name: string) =>
                    write(slotValue(name)),
                );
            for (const templateLine of template) {
                // One pass, so a `$` in a value is never read as a slot.
                const text = templateLine
                    .slice(inner)
                    .replace(
                        valuePattern,
                        (found, written: string | undefined) => {
                            if (written === undefined)
                                return fill(found, quotedText);
                            const bare = withoutOtherQuotes(
                                withoutComma(written),
                            );
                            // A slot alone keeps its type: `columns=$n`.
                            const slot = /^\$(\{\w+\}|\w+)$/.exec(bare)?.[1];
                            return `=${JSON.stringify(slot === undefined ? fill(bare, String) : slotValue(slot))}`;
                        },
                    );
                out.push(" ".repeat(depth) + text);
            }
        }
        const unused = slots.find((slot) => !filled.has(slot));
        if (unused !== undefined) {
            throw new Error(`the template of the repeat has no $${unused}`);
        }
    }

    return out;
}

/** A value as it stands between the quotes of a JSON string. */
function quotedText(value: unknown): string {
    return JSON.stringify(String(value)).slice(1, -1);
}
