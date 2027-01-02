/**
 * A Prettier plugin that sorts the class names a constant holds.
 *
 * `prettier-plugin-tailwindcss` sorts attributes and the arguments of a
 * function, and has no option for a constant. This one gives the same order to
 * the texts in a variable, a property or a function whose name ends in
 * `Classes` or `ClassName`. It stands after that plugin and runs it first.
 */

import { parsers as tailwindParsers } from "prettier-plugin-tailwindcss";
import { createSorter } from "prettier-plugin-tailwindcss/sorter";
import { parsers as typescriptParsers } from "prettier/plugins/typescript";

const holderName = /class(es|name)$/i;
const holderTypes = ["VariableDeclarator", "Property", "FunctionDeclaration"];

/** Whether a node is a variable, property or function that holds class names. */
const isHolder = (node) =>
    holderTypes.includes(node.type) &&
    holderName.test((node.id ?? node.key)?.name);

/** Whether a node is a text in quotes. */
const isText = (node) =>
    node.type === "Literal" && typeof node.value === "string";

/** One sorter for every file, because reading the Theme is slow. */
let sorter;

/** Sorts the class names in a text and keeps the space or quotes around them. */
const sorted = (text, { sortClassAttributes }) =>
    text.replace(
        /[^\s"']+\s[^]*[^\s"']/,
        (names) => sortClassAttributes([names])[0],
    );

/** Sorts each text under `node` that is in a holder of class names. */
function sortTexts(node, tools, isInHolder = false) {
    if (typeof node !== "object" || node === null) return;

    const isHeld = isInHolder || isHolder(node);
    if (isHeld && isText(node)) {
        node.value = sorted(node.value, tools);
        node.raw = sorted(node.raw, tools);
    } else if (isHeld && node.type === "TemplateElement") {
        node.value.raw = sorted(node.value.raw, tools);
    }

    for (const child of Object.values(node)) sortTexts(child, tools, isHeld);
}

/** The TypeScript parser, which hands the sorted texts to the printer. */
export const parsers = {
    typescript: {
        ...typescriptParsers.typescript,
        async parse(text, options) {
            const load = tailwindParsers.typescript;
            const parser = typeof load === "function" ? await load() : load;
            const tree = await parser.parse(text, options);
            sorter ??= createSorter({
                // Tailwind CSS and the Theme are those of this folder.
                base: import.meta.dirname,
                stylesheetPath: "./tailwind.css",
            });
            sortTexts(tree.body, await sorter);

            return tree;
        },
    },
};
