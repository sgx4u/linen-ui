/**
 * Writes the code of every card of the first page as one file that works in
 * another app. A card takes the helpers of the wall with it, and its small
 * movements become classes with their keyframes beside them.
 */

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseSync } from "@babel/core";

const website = path.join(import.meta.dirname, "..", "src", "app");
const wall = path.join(website, "(landing-page)");

/** The longest line of an import. */
const LINE = 80;

/** @typedef {{ name: string, from: string, isType: boolean }} ImportType */
/** @typedef {{ node: any, start: number, names: Set<string> }} DeclarationType */

/**
 * One source file, read.
 *
 * @typedef {object} SourceType
 * @property {string} text
 * @property {Map<string, ImportType>} imports By the name in this file.
 * @property {Map<string, DeclarationType>} declarations
 * @property {any[]} cards The properties of `cards`, if it has them.
 */

/**
 * Lists the names a part of a file reads, each with its place. The names of Props
 * and of fields are left out.
 *
 * @param {any} node
 * @param {any[]} [found]
 * @returns {any[]}
 */
function findNames(node, found = []) {
    if (node === null || typeof node !== "object") return found;
    if (Array.isArray(node)) {
        for (const one of node) findNames(one, found);

        return found;
    }

    const isName = node.type === "Identifier" || node.type === "JSXIdentifier";
    if (isName) found.push(node);
    for (const [key, value] of Object.entries(node)) {
        const isOther =
            /^(?:loc|extra|leadingComments|trailingComments|innerComments)$/.test(
                key,
            ) ||
            (key === "name" && node.type === "JSXAttribute") ||
            (key === "property" && node.computed === false) ||
            (key === "property" && node.type === "JSXMemberExpression") ||
            (key === "key" && node.computed !== true);
        if (!isOther) findNames(value, found);
    }

    return found;
}

/**
 * Reads a source file.
 *
 * @param {string} text
 * @returns {SourceType}
 */
export function readSource(text) {
    const file = /** @type {any} */ (
        parseSync(text, {
            babelrc: false,
            configFile: false,
            parserOpts: { plugins: ["typescript", "jsx"] },
        })
    );
    /** @type {SourceType} */
    const source = {
        text,
        imports: new Map(),
        declarations: new Map(),
        cards: [],
    };

    for (const statement of file.program.body) {
        if (statement.type === "ImportDeclaration") {
            for (const one of statement.specifiers)
                source.imports.set(one.local.name, {
                    name: one.imported?.name ?? one.local.name,
                    from: statement.source.value,
                    isType:
                        statement.importKind === "type" ||
                        one.importKind === "type",
                });
            continue;
        }

        const node = statement.declaration ?? statement;
        const name = node.id?.name ?? node.declarations?.[0].id.name;
        if (name === "cards") {
            source.cards = node.declarations[0].init.properties;
            continue;
        }
        source.declarations.set(name, {
            node,
            start: statement.leadingComments?.[0].start ?? node.start,
            names: new Set(findNames(node).map((one) => one.name)),
        });
    }

    return source;
}

/**
 * Reads the movements out of their CSS: the class and the keyframes of each.
 *
 * @param {string} css
 * @returns {Map<string, { className: string, keyframes: string }>}
 */
export function readMoves(css) {
    const moves = new Map();
    for (const [, name, animation = ""] of css.matchAll(
        /^\.(\w+) \{[^}]*?animation: ([^;]+);/gm,
    )) {
        const keyframes = new RegExp(
            `^@keyframes ${name} \\{[\\s\\S]*?^\\}`,
            "m",
        ).exec(css)?.[0];
        moves.set(name, {
            className: `motion-safe:animate-[${animation.replaceAll(/\s+/g, "_")}]`,
            keyframes,
        });
    }

    return moves;
}

/**
 * Gives the text of a part of a file with other words at some places.
 *
 * @param {string} text
 * @param {{ start: number, end: number }} part
 * @param {Array<{ start: number, end: number, text: string }>} changes
 * @returns {string}
 */
function rewrite(text, part, changes) {
    let result = text.slice(part.start, part.end);
    for (const change of changes.toSorted((one, two) => two.start - one.start))
        result =
            result.slice(0, change.start - part.start) +
            change.text +
            result.slice(change.end - part.start);

    return result;
}

/**
 * Lists the places where a movement is used, as `MOVES.beat`.
 *
 * @param {any} node
 * @param {any[]} [found]
 * @returns {any[]}
 */
function findMoves(node, found = []) {
    if (node === null || typeof node !== "object") return found;
    if (node.type === "MemberExpression" && node.object.name === "MOVES")
        found.push(node);
    else
        for (const [key, value] of Object.entries(node))
            if (key !== "loc") findMoves(value, found);

    return found;
}

/**
 * Writes the import of some names from one place.
 *
 * @param {string} from
 * @param {ImportType[]} names
 * @returns {string}
 */
function writeImport(from, names) {
    const isType = names.every((one) => one.isType);
    const words = names
        .toSorted((one, two) => one.name.localeCompare(two.name, "en"))
        .map((one) => (one.isType && !isType ? `type ${one.name}` : one.name));
    const start = isType ? "import type" : "import";
    const line = `${start} { ${words.join(", ")} } from "${from}";`;

    return line.length <= LINE
        ? line
        : `${start} {\n${words.map((word) => `    ${word},\n`).join("")}} from "${from}";`;
}

/**
 * Moves the lines of some code to the right or to the left, but not those inside
 * a template.
 *
 * @param {string} code
 * @param {number} spaces Below 0 for the left.
 * @returns {string}
 */
function shift(code, spaces) {
    let isInside = false;

    return code
        .split("\n")
        .map((line, index) => {
            const isText = isInside;
            if ((line.match(/(?<!\\)`/g) ?? []).length % 2 === 1)
                isInside = !isInside;

            if (index === 0 || isText || line === "") return line;

            return spaces < 0
                ? line.slice(-spaces)
                : `${" ".repeat(spaces)}${line}`;
        })
        .join("\n");
}

/**
 * Writes the code of one card.
 *
 * @param {any} card A property of `cards`.
 * @param {SourceType} topic The file it is in.
 * @param {Record<string, SourceType>} helpers What a card can import from the wall, by name.
 * @param {ReturnType<typeof readMoves>} moves
 * @returns {string}
 */
function writeCard(card, topic, helpers, moves) {
    /** @type {Map<string, ImportType>} */
    const imports = new Map();
    /** @type {Map<SourceType, Set<string>>} */
    const used = new Map();
    /** @param {SourceType} source @param {Iterable<string>} names */
    const add = (source, names) => {
        for (const name of names) {
            const isHere = source.declarations.has(name);
            const helper = helpers[name];
            const owner = isHere || !source.imports.has(name) ? source : helper;
            if (owner === undefined) {
                imports.set(
                    name,
                    /** @type {ImportType} */ (source.imports.get(name)),
                );
                continue;
            }
            const declaration = owner.declarations.get(name);
            if (declaration === undefined || used.get(owner)?.has(name))
                continue;
            used.set(owner, (used.get(owner) ?? new Set()).add(name));
            add(owner, declaration.names);
        }
    };
    const { body } = card.value;
    add(
        topic,
        findNames(card.value).map((one) => one.name),
    );
    // The movements are written out below.
    for (const names of used.values()) names.delete("MOVES");
    imports.delete("MOVES");

    /** @type {Set<string>} */
    const ownMoves = new Set();
    /** @param {SourceType} source @param {any} node @param {{ start: number, end: number }} part */
    const write = (source, node, part) =>
        rewrite(source.text, part, [
            ...findMoves(node).map((move) => {
                ownMoves.add(move.property.name);
                // `className={MOVES.beat}` needs no braces any more.
                const isAlone =
                    source.text.slice(move.start - 11, move.start) ===
                    "className={";

                return {
                    start: move.start - Number(isAlone),
                    end: move.end + Number(isAlone),
                    text: `"${moves.get(move.property.name)?.className}"`,
                };
            }),
            // A list of the card can have the name of one of a helper.
            ...(source === topic
                ? []
                : findNames(node)
                      .filter(
                          ({ name }) =>
                              source.declarations.has(name) &&
                              used.get(topic)?.has(name),
                      )
                      .map(({ name, start, end }) => ({
                          start,
                          end,
                          text: `TILE_${name}`,
                      }))),
        ]);

    const sources = [...used.keys()].toSorted(
        (one, two) => Number(one === topic) - Number(two === topic),
    );
    const parts = sources.flatMap((source) =>
        [...source.declarations]
            .filter(([name]) => used.get(source)?.has(name))
            .map(([, { node, start }]) =>
                write(source, node, { start, end: node.end }).replace(
                    /^export (?=function|const)/m,
                    "",
                ),
            ),
    );

    // Some cards work something out first, and then return what they show.
    const isBlock = body.type === "BlockStatement";
    const shown = isBlock ? body.body.at(-1).argument : body;
    const before = isBlock
        ? topic.text.slice(body.start + 1, body.body.at(-1).start)
        : "\n    ";
    const content = write(topic, shown, shown);
    const { name } = card.key;
    const title = `${name.charAt(0).toUpperCase()}${name.slice(1)}${name.endsWith("Card") ? "" : "Card"}`;
    const styles = [...ownMoves].toSorted().map((move) => {
        const keyframes = moves.get(move)?.keyframes.replaceAll(/\s+/g, " ");

        return `            <style href="${move}" precedence="medium">\n                {"${keyframes}"}\n            </style>\n`;
    });
    parts.push(
        [
            `export function ${title}() {${isBlock ? shift(before, -4) : before}return (`,
            '        <div className="w-72">',
            `${styles.join("")}            ${shift(content, isBlock ? 0 : 4)}`,
            "        </div>",
            "    );",
            "}",
        ].join("\n"),
    );

    /** @type {Map<string, ImportType[]>} */
    const bySource = new Map();
    for (const one of imports.values())
        bySource.set(one.from, [...(bySource.get(one.from) ?? []), one]);
    const places = [...bySource.keys()].toSorted();
    const components = places.filter((from) => from.startsWith("@/"));
    /** @param {(from: string) => boolean} isIn */
    const group = (isIn) =>
        places
            .filter(isIn)
            .map((from) => writeImport(from, bySource.get(from) ?? []))
            .join("\n");
    const names = components.map((from) => from.split("/").at(-1));

    return (
        [
            ...(names.length === 0
                ? []
                : [`// npx linen-ui@latest add ${names.join(" ")}`]),
            '"use client";',
            // React comes first.
            [
                group((from) => from === "react"),
                group((from) => /^l/.test(from)),
            ]
                .filter((part) => part !== "")
                .join("\n"),
            group((from) => from.startsWith("@")),
            ...parts,
        ]
            .filter((part) => part !== "")
            .join("\n\n")
            .replace('\n\n"use client"', '\n"use client"')
            // A rule of this website.
            .replaceAll(/^.*eslint-disable.*\n/gm, "")
            .concat("\n")
    );
}

/**
 * Writes the code of every card, by its topic and its name.
 *
 * @returns {Record<string, Record<string, string>>}
 */
export function writeCards() {
    /** @param {string[]} place */
    const read = (...place) => readFileSync(path.join(...place), "utf8");
    const tile = readSource(read(wall, "_components", "Tile.tsx"));
    const motion = readSource(read(wall, "_components", "Motion.tsx"));
    const steps = readSource(
        read(website, "docs", "cards", "_code", "Steps.tsx"),
    );
    const helpers = {
        ...Object.fromEntries(
            [...tile.declarations.keys()].map((name) => [name, tile]),
        ),
        SoundBars: motion,
        MOVES: motion,
        Steps: steps,
    };
    const moves = readMoves(read(wall, "_components", "motion.module.css"));

    return Object.fromEntries(
        readdirSync(path.join(wall, "_cards"))
            .filter((file) => file.endsWith(".tsx"))
            .map((file) => {
                const topic = readSource(read(wall, "_cards", file));

                return [
                    path.basename(file, ".tsx"),
                    Object.fromEntries(
                        topic.cards.map((card) => [
                            card.key.name,
                            writeCard(card, topic, helpers, moves),
                        ]),
                    ),
                ];
            }),
    );
}
