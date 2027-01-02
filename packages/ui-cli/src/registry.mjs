/**
 * Reads the registry: the files of one version of `linen-ui`, as
 * `<address>/<version>/index.json` and `<address>/<version>/<name>.json`.
 * What comes back is checked before any of it is used, because it is
 * read from the network.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isPlainObject } from "@sgx4u/object";
import { isExactVersion, isPackageName } from "./package-manager.mjs";

/**
 * Stands for the import path of the app's Component folder in a
 * registry file.
 */
export const componentsPlaceholder = "@@linen-components";

/** How long the command waits for one registry file, in milliseconds. */
export const registryTimeout = 30_000;

/** The most bytes of one registry file the command reads. */
export const registryMaxBytes = 5 * 1024 * 1024;

/**
 * One Component in the index of a registry version: its folder `name`,
 * whether it is a `helper` left out of the catalog, the other Components
 * it `needs`, and, when the index says them, the Node `types` it draws,
 * what it is, and other names people look for it by.
 *
 * @typedef {{ name: string, helper: boolean, needs: string[], types?: string[], description?: string, otherNames?: string[] }} IndexEntryType
 */

/**
 * A Node that a Component draws, such as `AccordionItem`.
 *
 * @typedef {object} NodeType
 * @property {string} type The Node type.
 * @property {string} [component] The React component of the Component that draws it, such as `CardModule`, when it is not the one named like the type.
 * @property {string} definition The name its Definition is exported under.
 * @property {string} definitionFile The file that exports it, without its extension.
 * @property {string} [folder] The Component whose folder has that file, one of those in `needs`, when it is not this one.
 */

/**
 * One Component as a registry holds it.
 *
 * @typedef {object} RegistryComponentType
 * @property {string} name Its folder name.
 * @property {string} version The version of `linen-ui` it belongs to.
 * @property {readonly NodeType[]} nodes The Nodes it draws. Empty when a Page document holds none of its own.
 * @property {string} [description] What it is, in a sentence.
 * @property {boolean} helper True when it stays out of the generated catalog.
 * @property {string[]} needs The other Components its files import.
 * @property {Record<string, string>} packages Outside packages it imports, each with an exact version.
 * @property {{ path: string, text: string }[]} typescript Its files, each a plain file name and its text.
 * @property {string} [libraryTypes] The source of the types of `linen-ui` that its Props name, for its documentation.
 * @property {{ path: string, text: string }[]} [javascript] The same files with the types removed.
 */

/**
 * @callback FetcherType Fetches a URL, as the global `fetch` does.
 * @param {string} url
 * @param {{ signal: AbortSignal }} options
 * @returns {Promise<Response>}
 */

const componentName = /^[a-z][a-z0-9-]*$/;
/** The names the generated files write as code. */
const typeName = /^[A-Z][A-Za-z0-9]*$/;
const exportName = /^[a-z][A-Za-z0-9]*$/;
/**
 * One file name: no folder, so a file can never leave its Component, and
 * no dot or dash at the end, which Windows would drop.
 */
const fileName = /^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/;
/** A name Windows reserves for a device, with or without an extension. */
const deviceName = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/** Words that cannot be the name of an import. */
const reservedWords = new Set([
    "arguments",
    "await",
    "break",
    "case",
    "catch",
    "class",
    "const",
    "continue",
    "debugger",
    "default",
    "delete",
    "do",
    "else",
    "enum",
    "eval",
    "export",
    "extends",
    "false",
    "finally",
    "for",
    "function",
    "if",
    "implements",
    "import",
    "in",
    "instanceof",
    "interface",
    "let",
    "new",
    "null",
    "package",
    "private",
    "protected",
    "public",
    "return",
    "static",
    "super",
    "switch",
    "this",
    "throw",
    "true",
    "try",
    "typeof",
    "undefined",
    "var",
    "void",
    "while",
    "with",
    "yield",
]);

/** Names the generated files already use for something else. */
const generatedDefinitionNames = new Set([
    "catalog",
    "definitions",
    "pageCatalog",
]);
const generatedTypeNames = new Set([
    "ComponentDefinitionType",
    "ComponentType",
    "PageCatalogType",
    "PageRegistryType",
]);
/** A Component of these names would collide with a generated file. */
const generatedFolderNames = new Set(["catalog", "components"]);

/**
 * Whether a value is the name of a Component folder.
 *
 * @param {unknown} value Anything read from a registry.
 * @returns {value is string} False also for the names of the generated files.
 */
function isComponentName(value) {
    return (
        typeof value === "string" &&
        componentName.test(value) &&
        !generatedFolderNames.has(value)
    );
}

/**
 * Whether a value can be the description of a Component, which may be left out.
 *
 * @param {unknown} value Anything read from a registry.
 * @returns {value is string | undefined}
 */
function isDescription(value) {
    return value === undefined || typeof value === "string";
}

/**
 * Whether a value is a list of Component folder names with none twice.
 *
 * @param {unknown} value Anything read from a registry.
 * @returns {value is string[]}
 */
function isNameList(value) {
    return (
        Array.isArray(value) &&
        value.every(isComponentName) &&
        new Set(value).size === value.length
    );
}

/**
 * Whether a value is one plain file name of a Component: lowercase, with
 * no folder, no dot or dash at the end, and not a Windows device name.
 *
 * @param {unknown} value
 * @returns {value is string}
 * @example
 * isFileName("button.tsx") // true
 * isFileName("con.tsx") // false
 */
export function isFileName(value) {
    return (
        typeof value === "string" &&
        fileName.test(value) &&
        !value.includes("..") &&
        !deviceName.test(value.split(".")[0] ?? "")
    );
}

/**
 * The name a file has in the type-free form of a Component.
 *
 * @param {string} file A file name of a Component.
 * @returns {string} `.tsx` becomes `.jsx` and `.ts` becomes `.js`; any other name stays.
 */
export function javascriptName(file) {
    return file.replace(/\.tsx$/, ".jsx").replace(/\.ts$/, ".js");
}

/**
 * Whether a value is the files of a Component: at least one, each with
 * a plain file name and its text, and no two names alike.
 *
 * @param {unknown} value Anything read from a registry.
 * @returns {value is { path: string, text: string }[]}
 */
function isFileList(value) {
    return (
        Array.isArray(value) &&
        value.length > 0 &&
        value.every(
            (file) =>
                isPlainObject(file) &&
                isFileName(file["path"]) &&
                typeof file["text"] === "string",
        ) &&
        new Set(value.map((file) => file["path"])).size === value.length
    );
}

/**
 * Whether a value is the index of a registry version: unique Component
 * names, and unique types where the entries say them.
 *
 * @param {unknown} value Parsed `index.json`.
 * @returns {value is { version: string, components: IndexEntryType[] }}
 */
export function isRegistryIndex(value) {
    if (
        !isPlainObject(value) ||
        typeof value["version"] !== "string" ||
        !Array.isArray(value["components"])
    ) {
        return false;
    }

    const entries = value["components"];
    const valid = entries.every(
        (entry) =>
            isPlainObject(entry) &&
            isComponentName(entry["name"]) &&
            typeof entry["helper"] === "boolean" &&
            isNameList(entry["needs"]) &&
            !entry["needs"].includes(entry["name"]) &&
            (entry["types"] === undefined ||
                (Array.isArray(entry["types"]) &&
                    entry["types"].every(isTypeName))) &&
            isDescription(entry["description"]) &&
            (entry["otherNames"] === undefined ||
                (Array.isArray(entry["otherNames"]) &&
                    entry["otherNames"].every(
                        (word) => typeof word === "string",
                    ))),
    );
    if (!valid) return false;

    const names = entries.map((entry) => entry["name"]);
    const types = entries.flatMap((entry) => entry["types"] ?? []);

    return (
        new Set(names).size === names.length &&
        new Set(types).size === types.length
    );
}

/**
 * Whether a value is one Node of a Component, with names that can be written
 * as code into the generated files.
 *
 * @param {unknown} value One of the `nodes` of a registry file.
 * @returns {value is NodeType}
 */
function isNode(value) {
    return (
        isPlainObject(value) &&
        isTypeName(value["type"]) &&
        (value["component"] === undefined || isTypeName(value["component"])) &&
        typeof value["definition"] === "string" &&
        exportName.test(value["definition"]) &&
        !reservedWords.has(value["definition"]) &&
        !generatedDefinitionNames.has(value["definition"]) &&
        typeof value["definitionFile"] === "string" &&
        componentName.test(value["definitionFile"]) &&
        (value["folder"] === undefined || isComponentName(value["folder"]))
    );
}

/**
 * Whether a value is a Node type that the generated files can import.
 *
 * @param {unknown} value
 * @returns {value is string}
 */
function isTypeName(value) {
    return (
        typeof value === "string" &&
        typeName.test(value) &&
        !generatedTypeNames.has(value)
    );
}

/**
 * Whether a value is one Component of a registry, named `name`, of the
 * version `version`.
 *
 * @param {unknown} value Parsed JSON of one Component's file.
 * @param {string} name The Component that was asked for.
 * @param {string} version The version that was asked for.
 * @returns {value is RegistryComponentType} It also needs the Definition file of each Node, among its files or in a Component it needs, and a JavaScript form that matches its files when it has one.
 */
export function isRegistryComponent(value, name, version) {
    if (
        !isPlainObject(value) ||
        value["name"] !== name ||
        !isComponentName(name) ||
        value["version"] !== version ||
        !Array.isArray(value["nodes"]) ||
        !value["nodes"].every(isNode) ||
        typeof value["helper"] !== "boolean" ||
        !isNameList(value["needs"]) ||
        value["needs"].includes(name) ||
        !isDescription(value["description"]) ||
        !isPlainObject(value["packages"]) ||
        !Object.entries(value["packages"]).every(
            ([packageName, packageVersion]) =>
                isPackageName(packageName) && isExactVersion(packageVersion),
        ) ||
        !isFileList(value["typescript"]) ||
        !["undefined", "string"].includes(typeof value["libraryTypes"])
    ) {
        return false;
    }

    // The generated catalog imports each Definition from its file.
    const paths = value["typescript"].map((file) => file.path);
    const needs = value["needs"];
    if (
        !value["nodes"].every((node) =>
            node.folder === undefined
                ? paths.includes(`${node.definitionFile}.ts`)
                : needs.includes(node.folder),
        )
    ) {
        return false;
    }

    const javascript = value["javascript"];
    if (javascript === undefined) return true;

    // The type-free form is the same files under the names the build gives.
    return (
        isFileList(javascript) &&
        [...javascript.map((file) => file.path)].sort().join("\0") ===
            value["typescript"]
                .map((file) => javascriptName(file.path))
                .sort()
                .join("\0")
    );
}

/**
 * The Components of a set that export the same Node type or the same
 * Definition name, as one sentence each.
 *
 * @param {readonly { name: string, nodes?: readonly NodeType[] | undefined }[]} components The folder name of each, with its Nodes when known.
 * @returns {string[]} Empty when nothing clashes.
 */
export function collisions(components) {
    const named = components.flatMap(({ name, nodes = [] }) =>
        nodes.map((node) => ({ ...node, name })),
    );

    /** @type {string[]} */
    const problems = [];

    for (const key of /** @type {const} */ (["type", "definition"])) {
        /** @type {Map<string, string>} */
        const seen = new Map();
        for (const node of named) {
            const value = node[key];
            const other = seen.get(value);
            if (other !== undefined) {
                problems.push(
                    `"${other}" and "${node.name}" both have the ${key === "type" ? "Node type" : "Definition"} ${value}, so the generated files would import it twice.`,
                );
            }
            seen.set(value, node.name);
        }
    }

    return problems;
}

/**
 * The error for a registry file that is over the size limit.
 *
 * @param {string} url The file.
 * @param {number} maxBytes The limit.
 * @returns {Error}
 */
function tooLarge(url, maxBytes) {
    return new Error(
        `The registry file ${url} is larger than ${maxBytes / (1024 * 1024)} MB, so it was not read.`,
    );
}

/**
 * Reads one file of the registry as text.
 *
 * @param {string} url An `https:`, `http:` or `file:` address.
 * @param {FetcherType} fetcher Used for an address that is not `file:`.
 * @param {{ timeout: number, maxBytes: number }} limits How long to wait, and how much to read.
 * @returns {Promise<string | undefined>} `undefined` when the file is not there.
 * @throws {Error} When the registry cannot be reached, is too slow, answers with an error, or sends too much.
 */
async function readRegistryFile(url, fetcher, { timeout, maxBytes }) {
    if (url.startsWith("file:")) {
        const file = fileURLToPath(url);
        if (!existsSync(file)) return undefined;
        if (statSync(file).size > maxBytes) throw tooLarge(url, maxBytes);

        return readFileSync(file, "utf8");
    }

    const signal = AbortSignal.timeout(timeout);
    /** @type {Uint8Array[]} */
    const chunks = [];
    let size = 0;
    let response;
    try {
        response = await fetcher(url, { signal });
        if (response.ok) {
            for await (const chunk of response.body ?? []) {
                size += chunk.byteLength;
                // Leaving the loop also stops the download.
                if (size > maxBytes) break;

                chunks.push(chunk);
            }
        } else {
            // A body nobody reads keeps the connection, and the process, open.
            await response.body?.cancel();
        }
    } catch {
        throw new Error(
            signal.aborted
                ? `The registry did not answer ${url} within ${timeout / 1000} seconds. Try again later.`
                : `The registry could not be reached at ${url}. Check your connection and run the command again.`,
        );
    }

    if (response.status === 404) return undefined;
    if (!response.ok) {
        throw new Error(`The registry answered ${response.status} for ${url}.`);
    }
    if (size > maxBytes) throw tooLarge(url, maxBytes);

    return new TextDecoder().decode(Buffer.concat(chunks));
}

/**
 * Parses JSON without throwing.
 *
 * @param {string | undefined} text The text of a registry file, when it was there.
 * @returns {unknown} `undefined` when the text is not JSON.
 */
function parsed(text) {
    try {
        return JSON.parse(text ?? "");
    } catch {
        return undefined;
    }
}

/**
 * The newest version of each major that a registry has, from its
 * `versions.json`.
 *
 * @param {object} input
 * @param {string} input.address The registry address from `linen.config.json`.
 * @param {FetcherType | undefined} [input.fetcher] Stand-in for `fetch`, the default.
 * @returns {Promise<Map<number, string>>} Each version by its major. Empty when the registry has no such file, or it cannot be read: a command works without it.
 * @example
 * (await newestVersions({ address })).get(1) // "1.5.0"
 */
export async function newestVersions({ address, fetcher = fetch }) {
    /** @type {unknown} */
    let value;
    try {
        value = parsed(
            await readRegistryFile(
                `${address.replace(/\/+$/, "")}/versions.json`,
                fetcher,
                { timeout: 5_000, maxBytes: registryMaxBytes },
            ),
        );
    } catch {
        return new Map();
    }
    const newest = isPlainObject(value) ? value["newest"] : undefined;

    return new Map(
        Object.entries(isPlainObject(newest) ? newest : {}).flatMap(
            ([major, version]) =>
                // It is given to a package manager, so it has to be plain.
                isExactVersion(version) && version.startsWith(`${major}.`)
                    ? [[Number(major), version]]
                    : [],
        ),
    );
}

/**
 * A reader of one version of a registry.
 *
 * @param {object} input
 * @param {string} input.address The registry address from `linen.config.json`.
 * @param {string} input.version The version of `linen-ui` in the app.
 * @param {FetcherType | undefined} [input.fetcher] Stand-in for `fetch`, the default.
 * @param {number} [input.timeout] Milliseconds to wait for one file; 30 seconds by default.
 * @param {number} [input.maxBytes] The most bytes of one file; 5 MB by default.
 * @returns {{ index(): Promise<IndexEntryType[]>, component(name: string): Promise<RegistryComponentType> }} Both throw an `Error`; a refusal of the registry is one clear sentence.
 * @example
 * const registry = openRegistry({ address: "https://registry.linen-ui.com", version: "1.4.2" })
 * await registry.component("button")
 */
export function openRegistry({
    address,
    version,
    fetcher = fetch,
    timeout = registryTimeout,
    maxBytes = registryMaxBytes,
}) {
    const base = `${address.replace(/\/+$/, "")}/${version}`;
    const limits = { timeout, maxBytes };

    /**
     * Refuses a registry file of another version than the one asked for.
     *
     * @param {unknown} value Parsed JSON of the file.
     * @param {string} what The file in words, to start the message.
     * @returns {void}
     * @throws {Error} When the file says it is for another version.
     */
    const sameVersion = (value, what) => {
        if (
            isPlainObject(value) &&
            typeof value["version"] === "string" &&
            value["version"] !== version
        ) {
            throw new Error(
                `${what} says it is for version ${value["version"]}, but version ${version} was asked for.`,
            );
        }
    };

    return {
        async index() {
            const text = await readRegistryFile(
                `${base}/index.json`,
                fetcher,
                limits,
            );
            if (text === undefined) {
                throw new Error(
                    `The registry has no files for version ${version} of linen-ui. Install a released version, or check "registry" in linen.config.json.`,
                );
            }

            const value = parsed(text);
            sameVersion(value, "The registry index");
            if (!isRegistryIndex(value)) {
                throw new Error(
                    `The registry index for version ${version} is not valid.`,
                );
            }

            return value.components;
        },
        async component(name) {
            const value = parsed(
                await readRegistryFile(`${base}/${name}.json`, fetcher, limits),
            );
            sameVersion(value, `The registry file of "${name}"`);
            if (!isRegistryComponent(value, name, version)) {
                throw new Error(
                    `The registry file of "${name}" for version ${version} is missing or not valid.`,
                );
            }

            return value;
        },
    };
}
