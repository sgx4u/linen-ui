/**
 * Opens an app and says where each copied Component stands against the
 * registry, for `add`, `list`, `diff` and `update`. The app's files are
 * compared with the registry of the version of `linen-ui` the app has
 * installed, and with the hash recorded when they were copied.
 */

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { formatUnifiedDiff } from "@sgx4u/code";
import { readConfig } from "./config.mjs";
import { readFailure } from "./failure.mjs";
import { installedVersion } from "./project.mjs";
import { componentsPlaceholder, openRegistry } from "./registry.mjs";

/** @typedef {import("./config.mjs").ConfigType} ConfigType */
/** @typedef {import("./registry.mjs").RegistryComponentType} RegistryComponentType */

/**
 * `current`: as copied, and the registry has nothing newer, or equal to
 * the registry's files however it got there. `behind`: as copied, and the
 * registry changed. `edited`: changed in the app. `edited-behind`: both.
 * `missing`: recorded, and its folder is gone. `gone`: recorded, and no
 * longer in the registry of this version, whether or not its folder is
 * there.
 *
 * @typedef {"current" | "behind" | "edited" | "edited-behind" | "missing" | "gone"} StateType
 */

/**
 * How one copied Component compares with the registry.
 *
 * @typedef {object} ComponentStatusType
 * @property {string} name Its folder name.
 * @property {StateType} state Where it stands.
 * @property {string[]} changed The files that differ from the registry, sorted, and each sub-folder or link the Component folder holds that the registry does not, with `/` after a folder.
 * @property {string} diff A unified diff from the app's files to the registry's, `""` when none differs or when it was not asked for.
 */

/**
 * @typedef {object} OpenedType What a command needs before it compares anything.
 * @property {ConfigType} config
 * @property {string} version The version of `linen-ui` installed in the app.
 * @property {ReturnType<typeof openRegistry>} registry
 */

/**
 * Reads the config and opens the registry of the installed version.
 *
 * @param {string} root Absolute folder of the app.
 * @param {import("./add.mjs").AddEnvironmentType} environment Stand-ins for tests.
 * @returns {{ ok: true } & OpenedType | { ok: false, problems: string[] }}
 */
export function openApp(root, environment) {
    const read = readConfig(root);
    if (!read.ok) return { ok: false, problems: [read.problem] };

    const installed = installedVersion(root);
    if (installed === undefined) {
        return {
            ok: false,
            problems: [
                `linen-ui is not installed in ${root}. Run "npx linen-ui init" there, or install your packages, first.`,
            ],
        };
    }
    const version = environment.target ?? installed;

    return {
        ok: true,
        config: read.config,
        version,
        registry: openRegistry({
            address: read.config.registry,
            version,
            fetcher: environment.fetcher,
        }),
    };
}

/**
 * A hash of a Component's files that does not depend on their order or
 * on the line endings a checkout gave them.
 *
 * @param {readonly { path: string, text: string }[]} files Each file's name and contents, in any order.
 * @returns {string} A SHA-256 hash in hex.
 * @example
 * hashFiles([{ path: "button.tsx", text: "…" }])
 */
export function hashFiles(files) {
    const hash = createHash("sha256");

    for (const file of [...files].sort((one, other) =>
        one.path < other.path ? -1 : 1,
    )) {
        hash.update(`${file.path}\0${file.text.replaceAll("\r\n", "\n")}\0`);
    }

    return hash.digest("hex");
}

/**
 * Whether a file is one the operating system or an editor leaves in a
 * folder by itself. It is nobody's edit, so it is not read as one.
 *
 * @param {string} name The file name, without its folder.
 * @returns {boolean}
 * @example
 * isSystemFile(".DS_Store") // true
 */
export function isSystemFile(name) {
    return /^(\.DS_Store|Thumbs\.db|desktop\.ini|\.directory|.*~|.*\.sw[a-p])$/iu.test(
        name,
    );
}

/**
 * The plain files of a copied Component as they are on disk, without the
 * ones `isSystemFile` names. Sub-folders and links are left out.
 *
 * @param {string} folder Absolute folder of the Component.
 * @returns {{ path: string, text: string }[]}
 */
export function filesOnDisk(folder) {
    return readdirSync(folder, { withFileTypes: true })
        .filter((entry) => entry.isFile() && !isSystemFile(entry.name))
        .map((entry) => ({
            path: entry.name,
            text: readFileSync(path.join(folder, entry.name), "utf8"),
        }));
}

/**
 * What a Component's folder holds besides plain files: a sub-folder, or
 * a link. The record knows only files, so each of these is the user's.
 *
 * @param {string} folder Absolute folder of the Component.
 * @returns {string[]} Their names, a folder with `/` at the end, sorted.
 */
export function foreignEntries(folder) {
    return readdirSync(folder, { withFileTypes: true })
        .filter((entry) => !entry.isFile() && !isSystemFile(entry.name))
        .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
        .sort();
}

/**
 * The file beside a Component's folder that hides it: `./button` finds
 * `button.tsx` before `button/index.ts`.
 *
 * @param {string} base Absolute folder that holds the Components.
 * @param {string} name The Component.
 * @returns {string | undefined} The file's name, or `undefined` when nothing hides the folder.
 */
export function hidingFile(base, name) {
    return ["ts", "tsx", "js", "jsx"]
        .map((extension) => `${name}.${extension}`)
        .find((file) => existsSync(path.join(base, file)));
}

/**
 * A registry Component's files as the app gets them: the placeholder
 * replaced by the app's alias. An app without TypeScript gets the
 * JavaScript form, or nothing when the registry has none.
 *
 * @param {RegistryComponentType} component The Component as the registry has it.
 * @param {ConfigType} config The app's `linen.config.json`.
 * @returns {{ path: string, text: string }[]}
 */
export function filesForApp(component, config) {
    // A project without TypeScript gets the files with the types removed.
    const files = config.typescript
        ? component.typescript
        : (component.javascript ?? []);

    return files.map((file) => ({
        path: file.path,
        text: file.text.replaceAll(componentsPlaceholder, config.alias),
    }));
}

/**
 * Whether the user changed a copied Component: a file differs from what
 * was copied, a file was added, or the folder holds a sub-folder or a
 * link, which the record cannot know.
 *
 * @param {object} input
 * @param {string} input.folder Absolute folder of the Component.
 * @param {string | undefined} input.recorded The hash recorded when it was copied.
 * @returns {boolean} `false` when the folder is not there.
 */
export function isEdited({ folder, recorded }) {
    return (
        existsSync(folder) &&
        (foreignEntries(folder).length > 0 ||
            hashFiles(filesOnDisk(folder)) !== recorded)
    );
}

/**
 * Compares one copied Component with the registry.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds `linen.config.json`.
 * @param {ConfigType} input.config Its contents.
 * @param {string} input.name The copied Component.
 * @param {RegistryComponentType | undefined} input.component The registry's entry, or `undefined` when the registry has none.
 * @param {boolean} [input.withDiff] Whether to write the diff; `false` when the caller never shows it.
 * @returns {ComponentStatusType}
 * @decision Files equal to the registry's are `current`, whatever hash was
 * recorded, because a user who made the registry's change by hand has no edit
 * left to lose.
 */
export function statusOf({ root, config, name, component, withDiff = true }) {
    const folder = path.join(root, config.components, name);
    const recorded = config.installed[name]?.hash;

    // First, because a Component the registry no longer has cannot be put back.
    if (component === undefined)
        return { name, state: "gone", changed: [], diff: "" };
    if (!existsSync(folder))
        return { name, state: "missing", changed: [], diff: "" };

    const mine = filesOnDisk(folder);
    const theirs = filesForApp(component, config);
    const foreign = foreignEntries(folder);
    const edited = foreign.length > 0 || hashFiles(mine) !== recorded;
    const behind = hashFiles(theirs) !== recorded;

    const names = [
        ...new Set([...mine, ...theirs].map((file) => file.path)),
    ].sort();
    /** @type {string[]} */
    const changed = [];
    let diff = "";
    for (const file of names) {
        // The same rule as the hash: line endings do not count.
        const [before, after] = [mine, theirs].map((files) =>
            files
                .find((item) => item.path === file)
                ?.text.replaceAll("\r\n", "\n"),
        );
        if (before === after) continue;

        changed.push(file);
        if (withDiff) {
            const fullName = path.posix.join(config.components, name, file);
            diff += formatUnifiedDiff({
                first: before ?? "",
                second: after ?? "",
                firstName: fullName,
                secondName: fullName,
            });
        }
    }

    // Equal to the registry's: the user may have made its change by hand.
    // Past this, a Component that is not edited can only be behind.
    if (changed.length === 0 && foreign.length === 0)
        return { name, state: "current", changed, diff };

    return {
        name,
        state: edited ? (behind ? "edited-behind" : "edited") : "behind",
        changed: [...changed, ...foreign].sort(),
        diff,
    };
}

/**
 * The sentence for a name that is not a copied Component.
 *
 * @param {string} name
 * @returns {string}
 */
export function notInApp(name) {
    return `"${name}" is not a Component of this app. Run "list" to see the ones it has.`;
}

/**
 * The status of the named Components, or of every copied one.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds `linen.config.json`.
 * @param {OpenedType} input.opened The config and registry of `openApp`.
 * @param {readonly string[]} input.names Empty for every copied Component.
 * @param {boolean} [input.withDiff] Whether to write the diffs; `false` for a command that never shows them.
 * @returns {Promise<{ ok: true, statuses: ComponentStatusType[], index: import("./registry.mjs").IndexEntryType[] } | { ok: false, problems: string[] }>} Sorted by name, each once, with the index of the registry. `ok: false` for a name that is not copied or a registry that cannot be read.
 */
export async function statuses({ root, opened, names, withDiff = true }) {
    const { config, registry } = opened;
    const copied = Object.keys(config.installed).sort();
    const unknown = names.filter((name) => !copied.includes(name));
    if (unknown.length > 0) {
        return {
            ok: false,
            problems: unknown.map(notInApp),
        };
    }

    try {
        const index = await registry.index();
        const known = new Set(index.map((entry) => entry.name));
        const result = await Promise.all(
            (names.length === 0 ? copied : [...new Set(names)].sort()).map(
                async (name) =>
                    statusOf({
                        root,
                        config,
                        name,
                        withDiff,
                        component: known.has(name)
                            ? await registry.component(name)
                            : undefined,
                    }),
            ),
        );

        return { ok: true, statuses: result, index };
    } catch (error) {
        return { ok: false, problems: [readFailure(error)] };
    }
}
