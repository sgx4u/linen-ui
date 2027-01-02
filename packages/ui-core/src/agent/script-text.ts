/**
 * Words, Prop pairs, and values of a line script.
 */

import { setOwnValue } from "../page/json-values.js";

/**
 * A value in single or curly quotes, up to the end of its word. A `|` or a
 * `=` inside means that its two marks are apostrophes of different values.
 */
export const otherQuotedValue: RegExp =
    /(?:'[^'|=]*'|‘[^‘’|=]*’|“[^“”|=]*”)(?![^\s,\]|>])/y;

/**
 * The pieces of `text` between the characters of `separators`, empty ones
 * included. Quoted text is kept whole, and so are lists when `keepLists` is
 * true. A quote opens only where a value starts, so the inch mark of `13"`
 * opens none, and neither does the bracket of `text=a[1` open a list.
 */
function splitOutsideQuotes(
    text: string,
    separators: string,
    keepLists: boolean,
): string[] {
    const found: string[] = [];
    let start = 0;
    let depth = 0;
    let quoted = false;

    for (let at = 0; at < text.length; at++) {
        const char = text[at] as string;
        const startsValue = !/[^\s=[,(|>]/.test(text[at - 1] ?? "");
        if (quoted && char === "\\") at += 1;
        else if (char === '"') quoted = !quoted && startsValue;
        else if (quoted) continue;
        else if (startsValue && /['‘“]/.test(char)) {
            otherQuotedValue.lastIndex = at;
            const [value = char] = otherQuotedValue.exec(text) ?? [];
            at += value.length - 1;
        } else if (
            keepLists &&
            char === "[" &&
            (startsValue || depth > 0 || !text.slice(start, at).includes("="))
        ) {
            depth += 1;
        } else if (char === "]") depth = Math.max(0, depth - 1);
        else if (depth === 0 && separators.includes(char)) {
            found.push(text.slice(start, at));
            start = at + 1;
        }
    }

    return [...found, text.slice(start)];
}

/**
 * Words of a line, keeping quoted text and lists whole. `separators` holds the
 * characters between words: inside a match a comma is one too.
 */
export function splitWords(line: string, separators = " "): string[] {
    return splitOutsideQuotes(line, separators, true).filter(
        (word) => word !== "",
    );
}

/** How many characters of space `line` starts with. */
export function indentOf(line: string): number {
    return line.length - line.trimStart().length;
}

/**
 * The steps of a path written in one word, with `>` between them.
 */
export function splitPath(word: string): string[] {
    return splitOutsideQuotes(word, ">", true)
        .flatMap((step) => [">", step])
        .slice(1)
        .filter((step) => step !== "");
}

/** `word` without the comma that parts it from the next one. */
export function withoutComma(word: string): string {
    return word.replace(/,$/, "");
}

/**
 * Prop values from `prop=value` words, which may have commas between them.
 * A Prop written twice is refused, because one of its values would be lost.
 */
export function readProps(list: readonly string[]): Record<string, unknown> {
    const props: Record<string, unknown> = {};
    for (const word of list) {
        // `label!=Save` is not a Prop named `label!`.
        const name = /^([\w-]+)=/.exec(word)?.[1];
        if (name === undefined) {
            throw new Error(`${JSON.stringify(word)} is not prop=value`);
        }
        if (Object.hasOwn(props, name)) {
            throw new Error(`${name} is written twice`);
        }
        const value = withoutComma(word.slice(name.length + 1));
        setOwnValue(props, name, readValue(value));
    }

    return props;
}

/**
 * One Prop value: `null`, a list, or text without the quotes around it. A
 * number or a boolean is text as it is written, in a list too, so `1.50` keeps
 * its zero; the page change turns it into what its Prop takes.
 */
export function readValue(text: string): unknown {
    if (text === "null") return null;
    if (!/^["[]/.test(text)) return withoutOtherQuotes(text);

    try {
        return JSON.parse(
            text.replace(
                /"(?:[^"\\]|\\.)*"|-?\d[\w.+-]*|true|false/g,
                (part) => (part.startsWith('"') ? part : JSON.stringify(part)),
            ),
        ) as unknown;
    } catch {
        throw new Error("a value could not be read");
    }
}

/**
 * `text` without the single or curly quotes around it. Quotes around parts of
 * it, as in `“Great” and “fast”`, stay.
 */
export function withoutOtherQuotes(text: string): string {
    return text.replace(
        /^(?:'((?:[^']|'(?=[\p{L}\d]))*)'|‘([^‘]*)’|“([^“]*)”)$/u,
        "$1$2$3",
    );
}

/**
 * A written value as plain text, without the quotes around it.
 */
export function readPlainText(text: string): string {
    return text.startsWith('"')
        ? String(readValue(text))
        : withoutOtherQuotes(text);
}

/**
 * Cells of a repeat or table row as they are written, split on `|`
 * outside quotes.
 */
export function splitCells(line: string): string[] {
    return splitOutsideQuotes(line, "|", false).map((cell) => cell.trim());
}

/**
 * Cells of a row as they are written: split on `|` when one is outside
 * quotes, and on spaces, with or without commas, when none is.
 */
export function splitRow(line: string): string[] {
    const found = splitCells(line);

    return found.length > 1 ? found : splitWords(line).map(withoutComma);
}

/**
 * Rejects a line that has words after the last one its command reads, so
 * that no part of a line is dropped in silence.
 */
export function rejectLeftoverWords(rest: readonly string[]): void {
    if (rest.length === 0) return;
    throw new Error(
        `${JSON.stringify(rest.join(" "))} is left over; quote a name with spaces, and write one change a line`,
    );
}
