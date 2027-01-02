/**
 * `linen.config.json`: the one file every command reads. `init` writes it, the
 * user may edit it, and `add`, `update` and `remove` keep the record of
 * copied Components in it.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isPlainObject } from "@sgx4u/object";

/** The name of the file, in the root of an app or a shared package. */
export const configFileName = "linen.config.json";

/** The official registry. Each version has its own folder there. */
export const registryAddress = "https://registry.linen-ui.com";

/** Address of the JSON Schema of `linen.config.json`, written as its `$schema`. */
export const schemaAddress = `${registryAddress}/linen-config.schema.json`;

/**
 * The record of one copied Component in `linen.config.json`.
 *
 * @typedef {object} CopiedComponentType
 * @property {string} version The version of `linen-ui` it was copied for.
 * @property {string} hash A hash of its files as they were copied.
 * @property {import("./registry.mjs").NodeType[]} nodes The Nodes it draws.
 * @property {string[]} needs The other Components its files import.
 * @property {boolean} [helper] True when it stays out of the generated catalog.
 */

/**
 * The content of `linen.config.json`.
 *
 * @typedef {object} ConfigType
 * @property {string} $schema Address of the JSON Schema of this file.
 * @property {"next" | "vite" | "package"} framework `package` is a shared package of a workspace that holds the Components.
 * @property {boolean} typescript Whether Components are copied as TypeScript; JavaScript otherwise.
 * @property {string} components Folder of the Components, relative to the app's root, with `/`. Not used when `shared` is set.
 * @property {string} alias Import path of that folder, such as `@/components/ui`, or `..` for imports between sibling folders.
 * @property {string} css The global stylesheet, relative to the root. Not in a shared package.
 * @property {string} [shared] In an app of a workspace: the folder of the shared package that holds the Components, relative to the app.
 * @property {string} registry Address of the registry, an `https:`, `http:` or `file:` URL.
 * @property {Record<string, CopiedComponentType>} installed The copied Components, by name.
 */

const frameworks = ["next", "vite", "package"];

/** A name that is safe to write into a generated file. */
const identifier = /^[A-Za-z][A-Za-z0-9-]*$/;
/** A name the generated files import, so it must be a JavaScript name. */
const codeName = /^[A-Za-z][A-Za-z0-9]*$/;
const componentFolder = /^[a-z][a-z0-9-]*$/;

/** An import path: no drive, no `\` and nothing that would end its string. */
const importPath = /^[^\\:"\r\n]+$/;

/** A path inside the app: relative, with `/`, and never climbing out. */
const insidePath = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[^\\:*?"<>|]+$/;

/** A relative path that may climb to a sibling package. */
const relativePath = /^(?![/\\])(?![A-Za-z]:)[^\\:*?"<>|]+$/;

/**
 * Why a value is not a config, or `undefined` when it is one.
 *
 * @param {unknown} value Parsed `linen.config.json`.
 * @returns {string | undefined}
 * @example
 * configProblem({ framework: "next" }) // "typescript must be true or false"
 */
export function configProblem(value) {
    if (!isPlainObject(value)) return `${configFileName} must hold an object`;

    if (!frameworks.includes(/** @type {string} */ (value["framework"]))) {
        return `framework must be one of: ${frameworks.join(", ")}`;
    }
    if (typeof value["typescript"] !== "boolean") {
        return "typescript must be true or false";
    }

    const shared = value["shared"];
    if (shared !== undefined && value["framework"] === "package") {
        return "shared belongs in an app, not in the shared package itself";
    }
    if (
        shared !== undefined &&
        (typeof shared !== "string" || !relativePath.test(shared))
    ) {
        return "shared must be a relative path to the shared package, written with /";
    }

    // The Components of an app with a shared package are in that package,
    // and a shared package has no stylesheet of its own.
    const paths = [
        ...(shared === undefined ? ["components"] : []),
        ...(value["framework"] === "package" ? [] : ["css"]),
    ];
    for (const key of paths) {
        const given = value[key];
        if (typeof given !== "string" || !insidePath.test(given)) {
            return `${key} must be a path inside the app, written with /`;
        }
    }

    for (const key of [
        ...(shared === undefined ? ["alias"] : []),
        "registry",
    ]) {
        if (typeof value[key] !== "string" || value[key] === "") {
            return `${key} must be text`;
        }
    }

    if (
        shared === undefined &&
        !importPath.test(/** @type {string} */ (value["alias"]))
    ) {
        return `alias must be an import path, such as @/components/ui, and not ${JSON.stringify(value["alias"])}`;
    }

    const installed = value["installed"];
    if (!isPlainObject(installed)) return "installed must be an object";

    for (const [name, entry] of Object.entries(installed)) {
        if (
            !isPlainObject(entry) ||
            typeof entry["version"] !== "string" ||
            typeof entry["hash"] !== "string"
        ) {
            return `installed.${name} must have a version and a hash`;
        }

        // These names are written into the generated files as code.
        const nodes = entry["nodes"];
        if (!Array.isArray(nodes) || !nodes.every(isPlainObject)) {
            return `installed.${name}.nodes must be a list of Nodes`;
        }
        for (const node of nodes) {
            for (const [key, shape, optional] of /** @type {const} */ ([
                ["type", codeName, false],
                ["component", codeName, true],
                ["definition", codeName, false],
                ["definitionFile", identifier, false],
                ["folder", componentFolder, true],
            ])) {
                const given = node[key];
                if (
                    given === undefined
                        ? !optional
                        : typeof given !== "string" || !shape.test(given)
                ) {
                    return `installed.${name}.nodes.${key} must be a plain name`;
                }
            }
        }
        const needs = entry["needs"];
        if (
            !Array.isArray(needs) ||
            !needs.every(
                (item) =>
                    typeof item === "string" && componentFolder.test(item),
            )
        ) {
            return `installed.${name}.needs must be a list of Component names`;
        }
        if (!componentFolder.test(name)) {
            return `installed.${name} is not the name of a Component`;
        }
    }

    return undefined;
}

/**
 * Reads the config of the app at `root`.
 *
 * @param {string} root Absolute folder of the app.
 * @returns {{ ok: true, config: ConfigType } | { ok: false, missing: boolean, problem: string }} `missing` is true when there is no file; `problem` is one sentence for the user.
 */
export function readConfig(root) {
    const file = path.join(root, configFileName);
    if (!existsSync(file)) {
        return {
            ok: false,
            missing: true,
            problem: `No ${configFileName} was found. Run "npx linen-ui init" first.`,
        };
    }

    let text;
    try {
        text = readFileSync(file, "utf8");
    } catch {
        return {
            ok: false,
            missing: false,
            problem: `${configFileName} could not be read.`,
        };
    }

    let parsed;
    try {
        parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
    } catch {
        return {
            ok: false,
            missing: false,
            problem: `${configFileName} is not valid JSON. Fix it, then run the command again.`,
        };
    }

    const problem = configProblem(parsed);
    if (problem !== undefined) {
        return {
            ok: false,
            missing: false,
            // Some problems name the file already, as "linen.config.json must hold an object".
            problem: problem.startsWith(configFileName)
                ? `${problem}.`
                : `${configFileName}: ${problem}.`,
        };
    }

    return { ok: true, config: /** @type {ConfigType} */ (parsed) };
}

/**
 * Writes the config, with the Components sorted by name so the file
 * changes as little as possible between runs.
 *
 * @param {string} root Absolute folder of the app.
 * @param {ConfigType} config What the file holds afterwards.
 * @returns {void}
 */
export function writeConfig(root, config) {
    const installed = Object.fromEntries(
        Object.entries(config.installed).sort(([one], [other]) =>
            one < other ? -1 : 1,
        ),
    );

    writeFileSync(
        path.join(root, configFileName),
        `${JSON.stringify({ ...config, installed }, null, 4)}\n`,
    );
}

/**
 * What to tell the user when the app's `linen.config.json` names a registry
 * other than the official one. `init` always writes the official
 * address, so another one was put there by hand. The command uses it,
 * and says so every time, because a registry also names the packages
 * that `add` installs.
 *
 * @param {string} root The folder that holds `linen.config.json`.
 * @returns {string | undefined} `undefined` for the official registry, or when there is no valid `linen.config.json`.
 * @example
 * registryNote(process.cwd())
 */
export function registryNote(root) {
    const read = readConfig(root);
    if (!read.ok) return undefined;

    const { registry } = read.config;
    if (registry.replace(/\/+$/u, "") === registryAddress) return undefined;

    return `Components come from ${registry}, which linen.config.json names, and not from the official registry ${registryAddress}.`;
}
