/**
 * Builds the registry of one version: one JSON file per Component and
 * an index, from the tested sources of the repository. A Component is a folder
 * of `packages/ui-components/src/elements`, or of `src/modules` when it is made
 * of others. One folder per framework holds the code for that framework, and
 * a `core` folder, when there is one, holds its Definitions. A Node of a
 * Definition `T` belongs to the folder that exports `TModule`, unless that has a
 * Definition of its own, and otherwise to the Definition's own folder, which then
 * exports `T`. Imports are
 * rewritten for an app, where the files of `core` and of the framework sit in
 * one folder the app owns.
 *
 * Run from anywhere: `node packages/ui-cli/scripts/build-registry.mjs`.
 * It writes `registry/<version>/` at the repository root. The same
 * sources give the same bytes.
 */

import { spawnSync } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { createRequire, isBuiltin } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    codeOf,
    declarationAt,
    libraryEntry,
    typeStart,
} from "../src/library.mjs";
import { isPackageName } from "../src/package-manager.mjs";
import { otherNames } from "./other-names.mjs";
import {
    collisions,
    componentsPlaceholder,
    isFileName,
    isRegistryComponent,
    isRegistryIndex,
    javascriptName,
} from "../src/registry.mjs";

/** The packages a copied file may import without the app adding them. */
const provided = new Set(["react", "react-dom", "linen-ui", "linen-ui/react"]);

/**
 * Matches a file that already starts with the `"use client"` directive, in
 * either quotes, with or without a semicolon, after any comments. A comment
 * never reaches past its own end, so nothing behind code is taken for it.
 */
const hasUseClient =
    /^(?:\s*(?:\/\/[^\n]*\n|\/\*(?:[^*]|\*(?!\/))*\*\/))*\s*(["'])use client\1/;

/** The directive and the block comments a file starts with. */
const fileHeader = /^(?:\s*(?:(["'])use client\1;?|\/\*[\s\S]*?\*\/))*\s*/;

/**
 * What makes a React file one that must run in the browser. Each is a thing a
 * Server Component cannot do: use a hook or a context, give a handler or any other
 * function to a Component, as a Prop or as its children, or call a function of
 * a file that may itself be one of the browser.
 */
const clientCode = [
    /\buse[A-Z]\w*[(<]|\bcreateContext[(<]|\bon[A-Z]\w*=\{/,
    /^(?:import|export) (?!type\b)[^;]*?"linen-ui\/react"/m,
    /\w=\{(?:async )?(?:\([^)]*\)|\w+) =>/,
    />\s*\{(?:async )?(?:\([^)]*\)|\w+) =>/,
    /^import \{(?:[^}]*,)?\s*(?!type\s)[a-z][^}]*\} from "(?:\.\/|[^"]*\/react\/)/m,
];

/** An import or a re-export that starts a line and has no comment inside. */
const importStatement =
    /^(import|export)\b(?:([\w$\s,*{}]*?)\bfrom)?(\s*)(["'])([^"'\n]+)\4(;?)/gm;

/** The first line of any other import or re-export. A dynamic import is not one. */
const otherImport =
    /^(?:import\b(?!\s*\()|export\s*(?:type\s*)?(?=[{*][^;]*?\bfrom\b)).*/m;

/** An import of the Component's own `core` folder from a framework's. */
const ownCore = /^\.\.\/core\/([^/]+)\.js$/;

/**
 * An import of another Component's file: `../../button/react/button.js`, or
 * `../../../elements/button/react/button.js` from a module to an element.
 */
const otherComponent =
    /^\.\.\/\.\.\/(?:\.\.\/(?:elements|modules)\/)?([a-z0-9-]+)\/([a-z]+)\/(.+)\.js$/;

/** @typedef {import("../src/registry.mjs").RegistryComponentType} RegistryComponentType */
/** @typedef {RegistryComponentType["typescript"][number]} RegistryFileType One file: its name and its text. */
/** @typedef {import("../src/registry.mjs").NodeType} NodeType */

/**
 * A Definition as a `core` file declares it.
 *
 * @typedef {object} DeclaredType
 * @property {string} type The Node type it describes.
 * @property {string} definition The name it is exported under.
 * @property {string} definitionFile The file that exports it, without its extension.
 * @property {boolean} catalog False when its Node is left out of the catalog.
 * @property {string} description What its Component is, in a sentence.
 */

/**
 * @typedef {object} SourcesType
 * @property {readonly string[]} parents Folders with one folder per Component.
 * @property {"react"} framework The framework to build for: which folder is read beside `core`.
 * @property {string} version The version the registry is built for.
 * @property {(name: string) => string} packageVersion The version to install of an outside package.
 * @property {ReadonlyMap<string, string>} [libraryTypes] The source of every type of `linen-ui`, by name.
 */

/**
 * The names a module exports with `export const`, `function`, `type` or
 * `class`, and through `export { … }`.
 *
 * @param {string} text A module's source.
 * @returns {string[]} A renamed export is listed under its new name.
 */
export function exportedNames(text) {
    const names = [
        ...text.matchAll(
            /^export\s+(?:declare\s+)?(?:async\s+)?(?:const|function|type|class)\s+(\w+)/gm,
        ),
    ].map((match) => /** @type {string} */ (match[1]));

    for (const list of text.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}/gm)) {
        for (const item of /** @type {string} */ (list[1]).split(",")) {
            const name = item
                .trim()
                .replace(/^type\s+/, "")
                .split(/\s+as\s+/)
                .pop();
            if (name) names.push(name);
        }
    }

    return names;
}

/**
 * The source files of a folder: `.ts` and `.tsx` at its top level,
 * without tests.
 *
 * @param {string} folder Folder of one Component.
 * @returns {string[]} File names, sorted.
 */
function sourceFiles(folder) {
    return readdirSync(folder, { withFileTypes: true })
        .filter(
            (entry) =>
                entry.isFile() &&
                /\.tsx?$/.test(entry.name) &&
                !/\.test\.tsx?$/.test(entry.name),
        )
        .map((entry) => entry.name)
        .sort();
}

/**
 * The package a specifier names: `@scope/name/sub` is `@scope/name`.
 *
 * @param {string} specifier What an import names, not a path.
 * @returns {string}
 */
function packageOf(specifier) {
    return specifier
        .split("/")
        .slice(0, specifier.startsWith("@") ? 2 : 1)
        .join("/");
}

/**
 * Rewrites the imports of one source file for an app.
 *
 * @param {object} input
 * @param {string} input.text The source to rewrite.
 * @param {string} input.file For error messages.
 * @param {string} input.name The Component the file belongs to.
 * @param {string} input.folder The folder it is in: `core`, or that of a framework.
 * @param {ReadonlySet<string>} input.components Every Component name.
 * @returns {{ text: string, needs: Set<string>, packages: Set<string> }} The new source, the other Components it imports, and the outside packages an app has to install.
 * @throws {Error} When an import is not one the registry knows how to rewrite. The message names the file and the import.
 */
export function rewriteImports(input) {
    const { file, name, folder, components } = input;
    /** @type {Set<string>} */
    const needs = new Set();
    /** @type {Set<string>} */
    const packages = new Set();
    /**
     * The error that stops the build, with the name of the file first.
     *
     * @param {string} reason
     * @returns {Error}
     */
    const refusal = (reason) => new Error(`${file}: ${reason}`);
    /**
     * The path an app imports the Component `other` by, recording it as needed
     * when it is not the file's own.
     *
     * @param {string} other
     * @returns {string}
     */
    const component = (other) => {
        if (!components.has(other))
            throw refusal(`"${other}" is not a Component.`);
        if (other !== name) needs.add(other);

        return other === name ? "." : `${componentsPlaceholder}/${other}`;
    };

    /**
     * What to do with a package an import names: a Node built-in is
     * refused, one the app already has is skipped, and any other is listed
     * for installing.
     *
     * @param {string} specifier
     * @returns {void}
     */
    const outside = (specifier) => {
        if (isBuiltin(specifier)) {
            throw refusal(
                `"${specifier}" is a Node built-in, which a Component cannot import.`,
            );
        }

        const outsidePackage = packageOf(specifier);
        if (!isPackageName(outsidePackage)) {
            throw refusal(`"${specifier}" is not a package name.`);
        }
        // A subpath of a package the app has is not another package.
        if (!provided.has(outsidePackage)) packages.add(outsidePackage);
    };

    const unread = otherImport.exec(input.text.replace(importStatement, ""));
    if (unread !== null) {
        throw refusal(
            `the import that starts with "${unread[0]}" could not be read. Take any comment out of it.`,
        );
    }

    const text = input.text.replace(
        importStatement,
        (statement, keyword, clause, gap, quote, specifier, semicolon) => {
            /**
             * The statement as written, with `next` as what it imports from.
             *
             * @param {string} next The new specifier.
             * @returns {string}
             */
            const to = (next) =>
                `${keyword}${clause === undefined ? "" : `${clause}from`}${gap}${quote}${next}${quote}${semicolon}`;

            if (specifier.startsWith("./"))
                return to(specifier.replace(/\.js$/, ""));

            // An app has the files of `core` and of the framework in one folder.
            const own = folder === "core" ? null : ownCore.exec(specifier);
            if (own !== null) return to(`./${own[1]}`);

            // Another Component's `core`, or its code for the same framework.
            const other = otherComponent.exec(specifier);
            if (
                other !== null &&
                (other[2] === "core" || other[2] === folder)
            ) {
                const from = component(/** @type {string} */ (other[1]));

                // The index of a Component also exports its React files, so a
                // Definition names the file, and loads no framework.
                return to(
                    folder === "core" && from !== "."
                        ? `${from}/${other[3]}`
                        : from,
                );
            }

            if (!specifier.startsWith(".")) {
                outside(specifier);

                return statement;
            }

            throw refusal(
                `the import "${specifier}" is not one the registry can rewrite.`,
            );
        },
    );

    // A dynamic import is not rewritten: a path would stay wrong in the app.
    for (const dynamic of text.matchAll(
        /\bimport\(\s*(["'])([^"'\n]+)\1\s*\)/g,
    )) {
        const specifier = /** @type {string} */ (dynamic[2]);
        if (specifier.startsWith(".")) {
            throw refusal(
                `the dynamic import of "${specifier}" is not one the registry can rewrite.`,
            );
        }
        outside(specifier);
    }

    return { text, needs, packages };
}

/**
 * The folder of each Component in `parents`, by its name.
 *
 * @param {readonly string[]} parents Folders with one folder per Component.
 * @returns {Map<string, string>}
 * @throws {Error} When two of them have a Component of the same name.
 */
function componentFolders(parents) {
    /** @type {Map<string, string>} */
    const folders = new Map();
    for (const parent of parents) {
        for (const entry of readdirSync(parent, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            if (folders.has(entry.name)) {
                throw new Error(`"${entry.name}" is in two folders.`);
            }
            folders.set(entry.name, path.join(parent, entry.name));
        }
    }

    return folders;
}

/**
 * Reads the sources of one Component: its files rewritten for an app, what
 * they need, the Definitions it declares and the names it exports.
 *
 * @param {object} input
 * @param {string} input.name The Component.
 * @param {string} input.directory Its folder in the sources.
 * @param {string} input.framework The framework to read.
 * @param {ReadonlySet<string>} input.components Every Component name.
 * @param {(name: string) => string} input.packageVersion The version to install of an outside package.
 * @returns {{ files: RegistryFileType[], needs: Set<string>, packages: Record<string, string>, definitions: DeclaredType[], exports: Set<string> }} The files are without the index.
 * @throws {Error} When the framework folder is missing, a file name cannot be taken, two files share one, or an import cannot be rewritten.
 */
function readComponent({
    name,
    directory,
    framework,
    components,
    packageVersion,
}) {
    /** @type {RegistryFileType[]} */
    const files = [];
    /** @type {Set<string>} */
    const needs = new Set();
    /** @type {Record<string, string>} */
    const packages = {};
    /** @type {DeclaredType[]} */
    const definitions = [];
    /** @type {Set<string>} */
    const exports = new Set();

    for (const part of ["core", framework]) {
        const folder = path.join(directory, part);
        if (!existsSync(folder)) {
            // A module draws the Nodes of other folders, so it may have none
            // of its own.
            if (part === "core") continue;
            throw new Error(`"${name}" has no ${part} folder.`);
        }

        for (const file of sourceFiles(folder)) {
            if (!isFileName(file)) {
                throw new Error(
                    `${name}/${file}: a file name must be lowercase letters, digits, dots and dashes, with no dot or dash at the end, and not a name Windows reserves.`,
                );
            }
            if (files.some((written) => written.path === file)) {
                throw new Error(`"${name}" has two files named ${file}.`);
            }

            const source = readFileSync(path.join(folder, file), "utf8");
            const rewritten = rewriteImports({
                text: source,
                file: path.posix.join(name, file),
                name,
                folder: part,
                components,
            });
            for (const other of rewritten.needs) needs.add(other);
            for (const outside of rewritten.packages) {
                packages[outside] = packageVersion(outside);
            }
            const named = /\bdefineComponent\(\{\s*name: "([A-Za-z0-9]+)"/.exec(
                source,
            );
            const exported = /^export const (\w+Definition)\b/m.exec(source);
            if (part === "core" && named !== null && exported !== null) {
                definitions.push({
                    type: /** @type {string} */ (named[1]),
                    definition: /** @type {string} */ (exported[1]),
                    definitionFile: file.replace(/\.ts$/, ""),
                    catalog: !/^\s*catalog: false,/m.test(source),
                    description: descriptionOf(source),
                });
            }
            if (part !== "core") {
                for (const one of exportedNames(source)) exports.add(one);
            }

            const client =
                part !== "core" &&
                clientCode.some((sign) => sign.test(source)) &&
                !hasUseClient.test(source);
            files.push({
                path: file,
                text: (client ? '"use client";\n\n' : "") + rewritten.text,
            });
        }
    }

    return { files, needs, packages, definitions, exports };
}

/**
 * The sentence a Definition describes its Component with.
 *
 * @param {string} text The file of the Definition.
 * @returns {string}
 */
function descriptionOf(text) {
    const [, sentence = ""] =
        /\bdefineComponent\(\{[\s\S]*?\bdescription:\s*"((?:[^"\\]|\\.)*)"/.exec(
            text,
        ) ?? [];

    return JSON.parse(`"${sentence}"`);
}

/**
 * The Nodes each Component draws. A Definition `T` is drawn by the folder
 * that exports `TModule`, unless that has a Definition `TModule`, and otherwise by
 * its own folder.
 *
 * @param {ReadonlyMap<string, ReturnType<typeof readComponent>>} read The sources of every Component, by name.
 * @returns {Map<string, (NodeType & { catalog: boolean, description: string })[]>} The Nodes of each Component: that of the Definition named after it, or after the element of a module, first, then by file name.
 * @throws {Error} When a Definition has no component to draw it, two folders export its module, or the module does not import from the Definition's folder.
 */
function drawnNodes(read) {
    /** @type {Map<string, (NodeType & { catalog: boolean, description: string })[]>} */
    const nodes = new Map([...read.keys()].map((name) => [name, []]));

    for (const [name, { definitions, exports }] of read) {
        for (const {
            type,
            definition,
            definitionFile,
            catalog,
            description,
        } of definitions) {
            const component = `${type}Module`;
            const [module, second] = [...read]
                // One with a Definition of its own, such as ButtonModule, draws that
                // Node, and the element draws its own.
                .filter(
                    ([, other]) =>
                        other.exports.has(component) &&
                        !other.definitions.some(
                            (own) => own.type === component,
                        ),
                )
                .map(([other]) => other);
            if (second !== undefined) {
                throw new Error(
                    `"${module}" and "${second}" both export ${component}.`,
                );
            }
            if (module === undefined && !exports.has(type)) {
                throw unusable(name);
            }

            const owner = module ?? name;
            if (owner !== name && !read.get(owner)?.needs.has(name)) {
                throw new Error(
                    `"${owner}" draws the Node ${type} of "${name}", so it must import from "${name}".`,
                );
            }
            nodes.get(owner)?.push({
                type,
                ...(module === undefined ? {} : { component }),
                definition,
                definitionFile,
                ...(owner === name ? {} : { folder: name }),
                catalog,
                description,
            });
        }
    }

    for (const [name, list] of nodes) {
        const main = `${name.replace(/-module$/, "")}-definition`;
        /**
         * What a Node is sorted by.
         *
         * @param {NodeType} node
         * @returns {string}
         */
        const key = (node) =>
            `${node.definitionFile === main ? 0 : 1}${node.definitionFile}`;
        list.sort((one, other) => (key(one) < key(other) ? -1 : 1));
    }

    return nodes;
}

/**
 * The error for a Component with nothing a Page document can use.
 *
 * @param {string} name The Component.
 * @returns {Error}
 */
function unusable(name) {
    return new Error(
        `"${name}" needs a Definition with a name, and a component exported under that name.`,
    );
}

/**
 * Builds every registry entry from the sources.
 *
 * @param {SourcesType} sources Where to read from.
 * @returns {RegistryComponentType[]} Sorted by name.
 * @throws {Error} When a Component lacks the framework folder; has no Definition and draws no Node; has a Definition that no component draws, or Nodes both in and out of the catalog; when a file has a name an app cannot take, two files share one, or one is an `index.ts`; when an import cannot be rewritten or names a file that is not copied; or when two Components share a Node type or a Definition name.
 */
export function buildRegistry(sources) {
    const { framework, packageVersion } = sources;
    const folders = componentFolders(sources.parents);
    const names = [...folders.keys()].sort();
    const components = new Set(names);
    const read = new Map(
        names.map((name) => [
            name,
            readComponent({
                name,
                directory: /** @type {string} */ (folders.get(name)),
                framework,
                components,
                packageVersion,
            }),
        ]),
    );
    const drawn = drawnNodes(read);

    const built = [...read].map(([name, component]) => {
        const { files, needs, packages, definitions } = component;
        const nodes = drawn.get(name) ?? [];
        if (definitions.length === 0 && nodes.length === 0) {
            throw unusable(name);
        }
        const { description = "" } =
            definitions.find(
                ({ definitionFile }) => definitionFile === `${name}-definition`,
            ) ??
            nodes[0] ??
            {};
        const helper = nodes.every((node) => !node.catalog);
        if (!helper && nodes.some((node) => !node.catalog)) {
            throw new Error(
                `"${name}" has Nodes both in and out of the catalog.`,
            );
        }
        if (files.some((file) => file.path === "index.ts")) {
            throw new Error(`"${name}" already has an index.ts.`);
        }
        // Only the files of the folder itself are copied, so an import of
        // anything else would break in the app.
        for (const file of files) {
            for (const target of relativeImports(file.text)) {
                if (!importsAFileOf(target, files)) {
                    throw new Error(
                        `${name}/${file.path}: imports "${target}", which is not a file the registry copies. Only the .ts and .tsx files of the Component's own folder are.`,
                    );
                }
            }
        }
        files.push({
            path: "index.ts",
            text: `${files
                .map(
                    (file) =>
                        `export * from "./${file.path.replace(/\.tsx?$/, "")}";`,
                )
                .join("\n")}\n`,
        });
        files.sort((one, other) => (one.path < other.path ? -1 : 1));
        const libraryTypes = libraryTypesOf(
            files,
            sources.libraryTypes ?? new Map(),
        );

        return {
            name,
            version: sources.version,
            ...(description === "" ? {} : { description }),
            nodes: nodes.map(
                ({ catalog: _, description: __, ...node }) => node,
            ),
            helper,
            needs: [...needs].sort(),
            packages: Object.fromEntries(
                Object.entries(packages).sort(([one], [other]) =>
                    one < other ? -1 : 1,
                ),
            ),
            typescript: files,
            ...(libraryTypes === "" ? {} : { libraryTypes }),
        };
    });

    const [clash] = collisions(built);
    if (clash !== undefined) throw new Error(clash);

    return built;
}

/**
 * The types of `linen-ui` that the exported types of a Component name, with
 * those that these name themselves.
 *
 * @param {readonly RegistryFileType[]} files The files of the Component.
 * @param {ReadonlyMap<string, string>} library Every type of `linen-ui`, by name.
 * @returns {string} Their source, in the order they are named. Empty when there are none.
 */
function libraryTypesOf(files, library) {
    /** @type {Map<string, string>} */
    const own = new Map();
    /** @type {string[]} */
    const open = [];
    /** @type {Set<string>} */
    const imported = new Set();

    for (const { text } of files) {
        for (const { 1: list = "", 2: source = "" } of text.matchAll(
            /^import [^"]*?\{([^}]*)\} from "([^"]+)"/gm,
        )) {
            if (!libraryEntry.test(source)) continue;
            for (const [name] of list.matchAll(/\w+Type\b/g))
                imported.add(name);
        }
        for (const match of text.matchAll(typeStart)) {
            const [, comment = "", exported, name = ""] = match;
            const type = declarationAt(text, match.index + comment.length);
            if (exported === undefined) own.set(name, type);
            else open.push(type);
        }
    }

    // It stands for the values of a Prop, which the documentation writes out.
    imported.delete("PropsOfType");

    /** @type {Map<string, string>} */
    const found = new Map();
    for (const type of open) {
        for (const [name] of codeOf(type).matchAll(/\b[A-Z]\w*Type\b/g)) {
            const inside = own.get(name);
            if (inside !== undefined) {
                own.delete(name);
                open.push(inside);
                continue;
            }

            const text = library.get(name);
            // A type of the library names others without an import here.
            const isNamed =
                imported.has(name) || [...found.values()].includes(type);
            if (text === undefined || found.has(name) || !isNamed) continue;
            found.set(name, text);
            open.push(text);
        }
    }

    return [...found.values()].join("\n\n");
}

/**
 * Every exported type in the sources of `linen-ui`, with its comment.
 *
 * @param {readonly string[]} folders Absolute folders, read with the folders in them.
 * @returns {Map<string, string>} By name.
 */
function readLibraryTypes(folders) {
    /** @type {Map<string, string>} */
    const types = new Map();
    for (const folder of folders) {
        for (const file of readdirSync(folder, { recursive: true }).sort()) {
            if (!/(?<!\.test)\.tsx?$/.test(String(file))) continue;
            const text = readFileSync(
                path.join(folder, String(file)),
                "utf8",
            ).replaceAll("\r\n", "\n");
            for (const match of text.matchAll(typeStart)) {
                const [, comment = "", exported, name = ""] = match;
                if (exported === undefined) continue;
                const type = declarationAt(text, match.index + comment.length);
                types.set(name, `${comment}${type}`);
            }
        }
    }

    return types;
}

/**
 * The relative paths a file imports or re-exports from, after the
 * rewrite.
 *
 * @param {string} text A rewritten file.
 * @returns {string[]}
 */
function relativeImports(text) {
    return [
        ...text.matchAll(
            /^(?:import|export)\b(?:[\w$\s,*{}]*?\bfrom)?\s*(["'])(\.[^"'\n]*)\1/gm,
        ),
    ].map((match) => /** @type {string} */ (match[2]));
}

/**
 * Whether a relative import names a file of the Component, or its index.
 *
 * @param {string} target Such as `./dialog-parts`.
 * @param {readonly RegistryFileType[]} files The files of the Component.
 * @returns {boolean}
 */
function importsAFileOf(target, files) {
    if (target === ".") return true;

    const plain = target.replace(/^\.\//, "");

    return (
        !plain.includes("/") &&
        files.some(
            (file) =>
                file.path === plain ||
                file.path === `${plain}.ts` ||
                file.path === `${plain}.tsx`,
        )
    );
}

/** Stands for an empty line while the compiler, which drops them, emits. */
const blankLine = "//@@linen-blank-line@@";

/**
 * Adds to every entry the same files with the types removed, as a
 * project without TypeScript gets them: `.jsx` and `.js`. The
 * TypeScript compiler removes the types and keeps the comments, empty
 * lines are put back, and Prettier formats the result with the
 * repository's own config, so it reads as written by hand. The start of a
 * file does not pass through the compiler, which drops a comment together
 * with an import of types below it.
 *
 * @param {RegistryComponentType[]} registry The typed entries.
 * @returns {Promise<RegistryComponentType[]>} New entries, each with `javascript`.
 * @throws {Error} When the compiler cannot emit a file.
 */
export async function withJavaScript(registry) {
    const require = createRequire(import.meta.url);
    const compiler = path.join(
        path.dirname(require.resolve("typescript/package.json")),
        "bin",
        "tsc",
    );
    const prettier = await import("prettier");
    const { default: prettierConfig } = await import("@repo/prettier-config");
    const work = mkdtempSync(path.join(tmpdir(), "linen-registry-js-"));
    const source = path.join(work, "src");
    const output = path.join(work, "out");

    try {
        for (const entry of registry) {
            mkdirSync(path.join(source, entry.name), { recursive: true });
            for (const file of entry.typescript) {
                writeFileSync(
                    path.join(source, entry.name, file.path),
                    file.text
                        .replace(fileHeader, "")
                        .replace(/^[ \t]*$/gm, blankLine),
                );
            }
        }
        writeFileSync(
            path.join(work, "tsconfig.json"),
            JSON.stringify({
                compilerOptions: {
                    rootDir: "./src",
                    outDir: "./out",
                    jsx: "preserve",
                    target: "esnext",
                    module: "esnext",
                    moduleResolution: "bundler",
                    verbatimModuleSyntax: true,
                    removeComments: false,
                    declaration: false,
                    sourceMap: false,
                    noCheck: true,
                    types: [],
                },
                include: ["src"],
            }),
        );

        const emitted = spawnSync(process.execPath, [compiler, "-p", work], {
            encoding: "utf8",
        });
        if (emitted.status !== 0) {
            throw new Error(
                `The compiler could not remove the types: ${emitted.stdout}${emitted.stderr}`,
            );
        }

        /** @type {RegistryComponentType[]} */
        const result = [];
        for (const entry of registry) {
            /** @type {RegistryFileType[]} */
            const javascript = [];
            for (const file of entry.typescript) {
                const name = javascriptName(file.path);
                const [header = ""] = fileHeader.exec(file.text) ?? [];
                const emittedText = readFileSync(
                    path.join(output, entry.name, name),
                    "utf8",
                )
                    .split("\n")
                    .map((line) => (line.trim() === blankLine ? "" : line))
                    .join("\n")
                    // What the compiler leaves of an import of types alone.
                    .replace(/^import \{\s*\} from .*\n/gm, "");

                javascript.push({
                    path: name,
                    text: await prettier.format(header + emittedText, {
                        ...prettierConfig,
                        parser: "babel",
                    }),
                });
            }

            result.push({ ...entry, javascript });
        }

        return result;
    } finally {
        rmSync(work, { recursive: true, force: true });
    }
}

/**
 * Writes the registry of a version into a folder, replacing what was
 * there: `index.json` and one `<name>.json` per Component.
 *
 * @param {RegistryComponentType[]} registry The entries of one version.
 * @param {string} folder Where the files go.
 * @returns {string[]} The file names written, sorted.
 * @throws {Error} When the command would refuse the index or an entry. Nothing is written then.
 */
export function writeRegistry(registry, folder) {
    const index = {
        version: registry[0]?.version ?? "",
        components: registry.map(
            ({ name, description, nodes, helper, needs }) => {
                // A module is looked for by the names of its element.
                const names = otherNames[name.replace(/-module$/, "")];

                return {
                    name,
                    ...(description === undefined ? {} : { description }),
                    ...(names === undefined
                        ? {}
                        : { otherNames: names.split(" ") }),
                    types: nodes.map((node) => node.type),
                    helper,
                    needs,
                };
            },
        ),
    };
    // What the command would refuse is never written.
    if (!isRegistryIndex(index)) {
        throw new Error("The registry index would not pass the checks of the command: a Component name or Node type is not valid, or is used twice.");
    }
    for (const entry of registry) {
        const { name } = entry;
        if (!isRegistryComponent(entry, name, index.version)) {
            throw new Error(
                `The registry file of "${name}" would not pass the checks of the command.`,
            );
        }
    }

    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });

    writeFileSync(
        path.join(folder, "index.json"),
        `${JSON.stringify(index, null, 4)}\n`,
    );

    for (const entry of registry) {
        writeFileSync(
            path.join(folder, `${entry.name}.json`),
            `${JSON.stringify(entry, null, 4)}\n`,
        );
    }

    return [
        "index.json",
        ...registry.map((entry) => `${entry.name}.json`),
    ].sort();
}

/**
 * The sources of this repository.
 *
 * @param {string} repositoryRoot Absolute folder of the checkout.
 * @returns {SourcesType} Its `packageVersion` throws for a package that `packages/ui-components` does not have installed.
 */
export function repositorySources(repositoryRoot) {
    const root = path.join(repositoryRoot, "packages", "ui-components");

    return {
        parents: ["elements", "modules"].map((folder) =>
            path.join(root, "src", folder),
        ),
        framework: "react",
        libraryTypes: readLibraryTypes(
            ["ui-core", "ui-react"].map((folder) =>
                path.join(repositoryRoot, "packages", folder, "src"),
            ),
        ),
        version: JSON.parse(
            readFileSync(
                path.join(
                    repositoryRoot,
                    "packages",
                    "linen-ui",
                    "package.json",
                ),
                "utf8",
            ),
        ).version,
        packageVersion(name) {
            const manifest = path.join(
                root,
                "node_modules",
                name,
                "package.json",
            );
            if (!existsSync(manifest)) {
                throw new Error(
                    `${name} is imported by a Component but is not installed in packages/ui-components.`,
                );
            }

            return JSON.parse(readFileSync(manifest, "utf8")).version;
        },
    };
}

if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    const repositoryRoot = path.join(import.meta.dirname, "..", "..", "..");
    const sources = repositorySources(repositoryRoot);
    const written = writeRegistry(
        await withJavaScript(buildRegistry(sources)),
        path.join(repositoryRoot, "registry", sources.version),
    );

    console.log(`Wrote ${written.length} files to registry/${sources.version}`);
}
