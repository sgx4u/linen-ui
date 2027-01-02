/**
 * The commands that tell what the library has: `search` and `docs`. They read
 * the registry only, so they also work before an app is set up.
 */

import path from "node:path";
import { withNeeds } from "./add.mjs";
import { readConfig, registryAddress } from "./config.mjs";
import { readFailure } from "./failure.mjs";
import { installedVersion, readManifest } from "./project.mjs";
import { componentsPlaceholder, openRegistry } from "./registry.mjs";

/** @typedef {import("./registry.mjs").RegistryComponentType} RegistryComponentType */
/** @typedef {import("./cli.mjs").EnvironmentType} EnvironmentType */
/** @typedef {{ text: string, component: RegistryComponentType }} SourceType A source file, and the Component it is of. */
/** @typedef {(name: string) => Promise<RegistryComponentType>} LoadType Reads another Component. */

/** The Components that are shown on the page of another one. */
export const pageOf = /** @type {Readonly<Record<string, string>>} */ ({
    "action-bar": "toolbar",
    "heatmap-module": "chart",
    "liquid-heart": "toggle",
    "mask-input": "input",
    "password-input": "input",
    "search-expand": "input",
    "show-more": "collapsible",
    "tree-select": "select",
});

/** Where the pages of the Components are. */
const pagesAddress = "https://linen-ui.com/docs/elements";

/**
 * How an app imports the Components: by the name of the shared package when
 * they are in one, which gives them out under `components`.
 *
 * @param {string} root Folder that holds the Components' `linen.config.json`.
 * @param {import("./config.mjs").ConfigType | undefined} config
 * @returns {string}
 */
function importPathOf(root, config) {
    if (config === undefined) return "@/components/ui";
    if (config.framework !== "package") return config.alias;

    const read = readManifest(root, "the shared package");
    const name = read.ok ? read.manifest["name"] : undefined;

    return `${typeof name === "string" ? name : path.basename(root)}/components`;
}

/**
 * Opens the registry of the app, or the official one in a folder that
 * is not set up: of the `linen-ui` installed there, else of the running version.
 *
 * @param {string} root Folder that holds the Components' `linen.config.json`.
 * @param {EnvironmentType} environment
 * @returns {{ ok: true, alias: string, registry: ReturnType<typeof openRegistry> } | { ok: false, problems: string[] }} `ok: false` when `linen.config.json` is not valid.
 */
function openLibrary(root, environment) {
    const read = readConfig(root);
    if (!read.ok && !read.missing) {
        return { ok: false, problems: [read.problem] };
    }

    const config = read.ok ? read.config : undefined;

    return {
        ok: true,
        alias: importPathOf(root, config),
        registry: openRegistry({
            address: config?.registry ?? registryAddress,
            version: installedVersion(root) ?? environment.version,
            fetcher: environment.fetcher,
        }),
    };
}

/**
 * How well a Component fits the words: every word has to be in its name, its
 * other names, its Node types or its description, and a name counts most.
 *
 * @param {Pick<import("./registry.mjs").IndexEntryType, "name" | "types" | "description" | "otherNames">} entry
 * @param {readonly string[]} words In lower case.
 * @returns {number} Zero when a word is missing.
 */
function scoreOf(
    { name, types = [], description = "", otherNames = [] },
    words,
) {
    const plainName = name.replaceAll("-", "");
    const rest =
        `${types.join(" ")} ${description} ${otherNames.join(" ")}`.toLowerCase();
    let score = 0;

    for (const word of words) {
        if (name === word || plainName === word) score += 8;
        else if (name.split("-").includes(word)) score += 4;
        else if (otherNames.includes(word)) score += 3;
        else if (plainName.includes(word)) score += 2;
        else if (rest.includes(word)) score += 1;
        else return 0;
    }

    return score;
}

/**
 * `search`: the Components whose names or description have every word, the
 * best first.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`, if there is one.
 * @param {readonly string[]} input.names The words to look for.
 * @param {EnvironmentType} input.environment
 * @returns {Promise<{ ok: true, command: "search", components: { name: string, description: string }[] } | { ok: false, command: "search", problems: string[] }>}
 */
export async function search({ root, names, environment }) {
    const words = names
        .flatMap((name) => name.toLowerCase().split(/[\s-]+/))
        .filter((word) => word !== "");
    if (words.length === 0) {
        return {
            ok: false,
            command: "search",
            problems: ['Name what to look for, such as "search date".'],
        };
    }

    const opened = openLibrary(root, environment);
    if (!opened.ok) return { ...opened, command: "search" };

    /** @type {import("./registry.mjs").IndexEntryType[]} */
    let index;
    try {
        index = await opened.registry.index();
    } catch (error) {
        return { ok: false, command: "search", problems: [readFailure(error)] };
    }

    return {
        ok: true,
        command: "search",
        components: index
            .map((entry) => ({ entry, score: scoreOf(entry, words) }))
            .filter(({ score }) => score > 0)
            .sort(
                (one, other) =>
                    other.score - one.score ||
                    one.entry.name.length - other.entry.name.length,
            )
            .map(({ entry: { name, description = "" } }) => ({
                name,
                description,
            })),
    };
}

/**
 * The text of a JSDoc block, without its stars.
 *
 * @param {string} comment From its first star to its last.
 * @returns {string}
 */
function commentText(comment) {
    return comment
        .replace(/^\/\*\*/, "")
        .replace(/\*\/\s*$/, "")
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*\* ?/, "").trimEnd())
        .join("\n")
        .trim();
}

/**
 * The JSDoc of a part as Markdown: its words, then its example. Its Props are
 * told by their type, so `@param`, `@returns`, `@throws` and `@see` are left
 * out.
 *
 * @param {string} comment
 * @returns {string}
 */
function partText(comment) {
    const [words = "", ...examples] = commentText(comment)
        // Each of these tags with every line it goes on over.
        .replaceAll(/^@(?:param|returns|see|throws)\b.*(?:\n(?!@).*)*/gm, "")
        .split(/^@example[ \t]*\n?/m);

    return [
        words
            .replaceAll(/^@decision /gm, "")
            .replaceAll(/\n{3,}/g, "\n\n")
            .trim(),
        ...examples.map((example) => `\`\`\`tsx\n${example.trim()}\n\`\`\``),
    ]
        .filter((part) => part !== "")
        .join("\n\n");
}

/**
 * Whether an export of a `.tsx` file is told as a part: every `const`, such as
 * `toasts` or a context, and a function that is a component or a hook. Any other
 * function is a helper of the Component's own files.
 *
 * @param {string | undefined} kind `function` or `const`.
 * @param {string} title
 * @returns {boolean}
 */
function isPart(kind, title) {
    return kind === "const" || /^(?:[A-Z]|use[A-Z])/.test(title);
}

/** A comment or a string of a source file, whose brackets do not count. */
const notCode = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|`[^`]*`/g;

/**
 * A source text with spaces for its comments and strings, which keep every other
 * character at its place.
 *
 * @param {string} text
 * @returns {string}
 */
export function codeOf(text) {
    return text.replaceAll(notCode, (skipped) => " ".repeat(skipped.length));
}

/**
 * The declaration that starts at a place, up to the `;` that ends it.
 *
 * @param {string} text A source file.
 * @param {number} start
 * @returns {string}
 */
export function declarationAt(text, start) {
    const rest = text.slice(start);
    const code = codeOf(rest);
    let depth = 0;

    for (let place = 0; place < code.length; place += 1) {
        const sign = code.charAt(place);
        if ("([{".includes(sign)) depth += 1;
        else if (")]}".includes(sign)) depth -= 1;
        else if (sign === ";" && depth === 0) return rest.slice(0, place + 1);
    }

    return rest;
}

/** Every type with a comment, with or without `export`. */
export const typeStart =
    /^(\/\*\*(?:[^*]|\*(?!\/))*\*\/)\r?\n(export )?type (\w+)/gm;

/** The entries of `linen-ui` that a Component imports from. */
export const libraryEntry = /^linen-ui(?:\/react)?$/;

/**
 * What a literal of an object or a list holds, one text for each, without the
 * comments before it.
 *
 * @param {string} literal From its `{` or `[`.
 * @returns {string[]}
 */
function entriesOf(literal) {
    const code = codeOf(literal);
    /** @type {string[]} */
    const entries = [];
    let depth = 0;
    let start = 1;

    for (let place = 0; place < code.length; place += 1) {
        const sign = code.charAt(place);
        if ("([{".includes(sign)) depth += 1;
        else if (")]}".includes(sign)) depth -= 1;
        if (depth === 0 || (depth === 1 && sign === ",")) {
            entries.push(
                literal
                    .slice(start, place)
                    .replaceAll(/\/\*[\s\S]*?\*\/|^\s*\/\/[^\n]*/gm, "")
                    .trim(),
            );
            start = place + 1;
        }
        if (depth === 0) break;
    }

    return entries.filter((entry) => entry !== "");
}

/** An entry of an object: its name, then what it holds. */
const objectEntry = /^(?:"([^"]+)"|([\w$]+))\s*:\s*([\s\S]*)$/;

/**
 * Where a name of a file is declared: in the file, in another one of its
 * Component, in the Component it is imported from, or in `linen-ui`.
 *
 * @param {"type" | "const"} kind
 * @param {string} name
 * @param {SourceType} from The file that uses it.
 * @param {LoadType} load
 * @returns {Promise<(SourceType & { start: number }) | undefined>} Nothing for a name of another package, and for the Props of another Component, which has docs of its own.
 */
async function findDeclaration(kind, name, { text, component }, load) {
    const declared = new RegExp(`^(?:export )?${kind} ${name}\\b`, "m");
    /**
     * @param {RegistryComponentType} owner
     * @param {readonly string[]} texts
     */
    const among = (owner, texts) => {
        for (const one of texts) {
            const start = one.search(declared);
            if (start !== -1) return { text: one, start, component: owner };
        }

        return undefined;
    };

    for (const [, list = "", source = ""] of text.matchAll(
        /^import [^"]*?\{([^}]*)\} from "([^"]+)"/gm,
    )) {
        const isLibrary = libraryEntry.test(source);
        if (
            !(isLibrary || source.startsWith(`${componentsPlaceholder}/`)) ||
            !new RegExp(`\\b${name}\\b`).test(list)
        )
            continue;
        if (isLibrary) return among(component, [component.libraryTypes ?? ""]);
        if (name.endsWith("PropsType")) return undefined;

        const other = await load(
            /** @type {string} */ (
                source.slice(componentsPlaceholder.length + 1).split("/")[0]
            ),
        );

        return among(
            other,
            other.typescript.map((file) => file.text),
        );
    }

    return among(component, [
        text,
        ...component.typescript.map((file) => file.text),
    ]);
}

/** Where a type takes its values from a `const`: its keys, or what it lists. */
const fromConst = /(keyof) typeof ([\w.]+)|\(typeof ([\w.]+)\)\[number\]/g;

/**
 * The values a `const` has at a place, such as the keys of `sizeClasses`.
 *
 * @param {string} place The name of the `const`, and the keys to follow in it.
 * @param {boolean} ofKeys Whether the values are the keys of an object there, and not what a list holds.
 * @param {SourceType} from The file that names it.
 * @param {LoadType} load
 * @returns {Promise<string[]>} None when they are not written out in the `const`.
 */
async function valuesAt(place, ofKeys, from, load) {
    const [name = "", ...keys] = place.split(".");
    const found = await findDeclaration("const", name, from, load);
    if (found === undefined) return [];

    const declaration = declarationAt(found.text, found.start);
    let literal = declaration.slice(declaration.indexOf(" = ") + 3).trim();
    for (const key of keys) {
        literal =
            entriesOf(literal)
                .map((entry) => objectEntry.exec(entry))
                .find((entry) => (entry?.[1] ?? entry?.[2]) === key)?.[3] ?? "";
    }
    if (!literal.startsWith(ofKeys ? "{" : "[")) return [];

    return entriesOf(literal).flatMap((entry) => {
        const value = ofKeys
            ? objectEntry.exec(entry)?.slice(1, 3).find(Boolean)
            : /^"([^"]*)"$/.exec(entry)?.[1];

        return value === undefined ? [] : [value];
    });
}

/**
 * A type with its values written out, where it takes them from a `const`.
 *
 * @param {string} type
 * @param {SourceType} from The file of the type.
 * @param {LoadType} load
 * @returns {Promise<string | undefined>} Nothing when a value cannot be told.
 */
async function withValues(type, from, load) {
    // The values of a Prop, by the Definition that has it.
    let text = type.replaceAll(
        /PropsOfType<typeof (\w+)Definition>\["(\w+)"\]/g,
        "(typeof $1Props.$2.values)[number]",
    );
    for (const [part, ofKeys, keysPlace, listPlace] of text.matchAll(
        fromConst,
    )) {
        const values = await valuesAt(
            keysPlace ?? listPlace ?? "",
            ofKeys !== undefined,
            from,
            load,
        );
        if (values.length === 0) return undefined;

        text = text.replace(
            part,
            values.map((value) => `"${value}"`).join(" | "),
        );
    }

    return /\btypeof\b/.test(codeOf(text)) ? undefined : text;
}

/**
 * The types that the Props of a Component name and that stand in other files,
 * with those that they name themselves: their fields, or their values.
 *
 * @param {RegistryComponentType} component
 * @param {LoadType} load
 * @returns {Promise<string[]>} One declaration each, in the order they are named.
 * @example
 * await namedTypes(component, (name) => registry.component(name)) // ["export type OptionType = {…};"]
 */
export async function namedTypes(component, load) {
    /** @typedef {SourceType & { type: string }} OpenType */
    /** @type {OpenType[]} */
    const open = [];
    /**
     * The types that stand under the Props already, by name.
     *
     * @type {Map<string, OpenType>}
     */
    const shown = new Map();
    /** @type {Set<string>} */
    const seen = new Set();
    /** @type {string[]} */
    const types = [];

    for (const { path: file, text } of component.typescript) {
        if (!file.endsWith(".tsx")) continue;
        for (const match of text.matchAll(typeStart)) {
            const [, comment = "", exported, name = ""] = match;
            const type = declarationAt(text, match.index + comment.length);
            shown.set(name, { type, text, component });
            // One that is not given out counts only when another one names it.
            if (exported !== undefined) {
                seen.add(name);
                open.push({ type, text, component });
            }
        }
    }

    for (const from of open) {
        for (const [name] of codeOf(from.type).matchAll(/\b[A-Z]\w*Type\b/g)) {
            if (seen.has(name)) continue;
            seen.add(name);

            const own =
                from.component === component ? shown.get(name) : undefined;
            if (own !== undefined) {
                open.push(own);
                continue;
            }

            const found = await findDeclaration("type", name, from, load);
            if (found === undefined) continue;

            const type = await withValues(
                declarationAt(found.text, found.start),
                found,
                load,
            );
            if (type === undefined) continue;

            const before = found.text.slice(0, found.start).trimEnd();
            types.push(
                before.endsWith("*/")
                    ? `${before.slice(before.lastIndexOf("/**"))}\n${type}`
                    : type,
            );
            open.push({ ...found, type });
        }
    }

    return types;
}

/**
 * The documentation of one Component as Markdown: what it is, how it is added
 * and imported, and each part with its Props, from its own source files.
 *
 * @param {RegistryComponentType} component
 * @param {readonly string[]} needs Every other Component that `add` copies with it, also those that only its needs need.
 * @param {string} alias The import path of the Components in the app.
 * @param {readonly string[]} [named] The types of other files that its Props name, from {@link namedTypes}.
 * @returns {string}
 * @example
 * componentDocs(component, ["icon"], "@/components/ui") // "# button\n\n…"
 */
export function componentDocs(component, needs, alias, named = []) {
    const { name, description, nodes, packages, typescript } = component;
    /** @type {string[]} */
    const parts = [];
    /** @type {string[]} */
    const types = [];
    /** @type {string[]} */
    const names = [];

    for (const { path: file, text } of typescript) {
        if (!file.endsWith(".tsx")) continue;

        for (const match of text.matchAll(
            /^(\/\*\*(?:[^*]|\*(?!\/))*\*\/)\r?\n(export )?(function|const|type) (\w+)/gm,
        )) {
            const [, comment = "", exported, kind, title = ""] = match;
            if (kind === "type") {
                types.push(
                    `${comment}\n${declarationAt(text, match.index + comment.length).trimStart()}`,
                );
            } else if (exported !== undefined && isPart(kind, title)) {
                names.push(title);
                parts.push(`## ${title}\n\n${partText(comment)}`);
            }
        }
    }

    // A Part of another Component that this one gives out too.
    for (const { path: file, text } of typescript) {
        if (!file.endsWith(".tsx")) continue;

        for (const [, list = ""] of text.matchAll(
            /^export \{([^}]*)\} from /gm,
        )) {
            names.push(
                ...list
                    .split(",")
                    .map((name) => name.trim())
                    // A type is told under the Props, and JavaScript has none.
                    .filter((name) => name !== "" && !name.startsWith("type ")),
            );
        }
    }
    if (names.length === 0) {
        names.push(...nodes.map(({ type, component: own }) => own ?? type));
    }
    const outside = Object.keys(packages);

    return `${[
        `# ${name}`,
        description ?? "",
        [
            `- Add it: \`npx linen-ui add ${name}\``,
            `- Import it: \`import { ${[...new Set(names)].join(", ")} } from "${alias}/${name}";\``,
            `- Page: ${pagesAddress}/${pageOf[name] ?? name.replace(/-module$/, "")}`,
            ...(needs.length === 0
                ? []
                : [`- Adds these too: ${needs.join(", ")}`]),
            ...(outside.length === 0
                ? []
                : [`- Installs: ${outside.join(", ")}`]),
        ].join("\n"),
        ...parts,
        ...(types.length === 0
            ? []
            : [`## Props\n\n\`\`\`ts\n${types.join("\n\n")}\n\`\`\``]),
        ...(named.length === 0
            ? []
            : [
                  `## Types the Props name\n\n\`\`\`ts\n${named.join("\n\n")}\n\`\`\``,
              ]),
    ]
        .filter((part) => part !== "")
        .join("\n\n")}\n`;
}

/**
 * `docs`: the documentation of each named Component, for the version the app
 * has.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`, if there is one.
 * @param {readonly string[]} input.names
 * @param {EnvironmentType} input.environment
 * @returns {Promise<{ ok: true, command: "docs", components: { name: string, docs: string }[] } | { ok: false, command: "docs", problems: string[] }>}
 */
export async function docs({ root, names, environment }) {
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "docs", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "docs", problems });

    if (names.length === 0) {
        return stopped(['Name a Component, such as "docs button".']);
    }

    const opened = openLibrary(root, environment);
    if (!opened.ok) return stopped(opened.problems);

    const { alias, registry } = opened;
    /** @type {import("./registry.mjs").IndexEntryType[]} */
    let index;
    /** @type {RegistryComponentType[]} */
    let components;
    /** @type {string[][]} */
    let types;
    try {
        index = await registry.index();
        const known = new Set(index.map(({ name }) => name));
        const missing = names.filter((name) => !known.has(name));
        if (missing.length > 0) {
            return stopped(
                missing.map(
                    (name) =>
                        `The registry has no Component "${name}". Run "search ${name}" to find one.`,
                ),
            );
        }

        components = await Promise.all(
            [...new Set(names)].map((name) => registry.component(name)),
        );
        types = await Promise.all(
            components.map((component) =>
                namedTypes(component, (name) => registry.component(name)),
            ),
        );
    } catch (error) {
        return stopped([readFailure(error)]);
    }

    return {
        ok: true,
        command: "docs",
        components: components.map((component, place) => ({
            name: component.name,
            docs: componentDocs(
                component,
                withNeeds([component.name], index)
                    .filter((name) => name !== component.name)
                    .sort(),
                alias,
                types[place],
            ),
        })),
    };
}
