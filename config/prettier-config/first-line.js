/**
 * A Prettier plugin that starts a text in quotes on the line it belongs to,
 * however long the text is.
 *
 * Prettier moves a text that is too wide to a line of its own, after a name
 * and in a call that takes nothing else. It has no option for this.
 */

import { builders, utils } from "prettier/doc";
import { printers as estreePrinters } from "prettier/plugins/estree";

/** The pieces of a layout, without the lists and empty texts around them. */
const pieces = (doc) => [doc].flat(Infinity).filter((piece) => piece !== "");

/** The text an indented line holds, if that is all it holds. */
function loneText(doc) {
    if (doc?.type !== "indent") return;

    const [line, text, ...rest] = pieces(doc.contents);
    const isLone =
        line.type === "line" &&
        rest.length === 0 &&
        typeof text === "string" &&
        /^["']/.test(text);

    return isLone ? text : undefined;
}

/**
 * Prints a text with no line break before it.
 *
 * Prettier measures a line up to where it can break next. The text keeps that
 * place until it is printed, or its width would break what stands before it.
 * It counts as printed once the group in front of it is, which is what `id`
 * tells. The group around that one keeps the break from the code around it.
 */
function unbroken(text) {
    const id = Symbol("printed");
    const printed = builders.group("", { id, shouldBreak: true });

    return [
        builders.conditionalGroup([printed]),
        builders.ifBreak(text, [builders.softline, text], { groupId: id }),
    ];
}

/** Takes away the line break before a text that stands alone. */
function onFirstLine(doc) {
    if (doc.type !== "group") return doc;

    const [first, second, ...rest] = pieces(doc.contents);
    const named = second === undefined ? loneText(first) : undefined;
    if (named !== undefined) return [" ", unbroken(named)];

    const given = first === "(" ? loneText(second) : undefined;
    if (given !== undefined && rest.at(-1) === ")")
        return ["(", unbroken(given), ")"];

    return doc;
}

/** The printer of JavaScript and TypeScript. */
export const printers = {
    estree: {
        ...estreePrinters.estree,
        print(path, ...rest) {
            const doc = estreePrinters.estree.print(path, ...rest);

            // The whole file is in the root, so it is searched once.
            return path.parent === null ? utils.mapDoc(doc, onFirstLine) : doc;
        },
    },
};
