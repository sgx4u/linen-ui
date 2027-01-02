/**
 * `add`: copies Components from the registry into the app, with the
 * Components they need and the outside packages they import. A folder
 * that is already there is replaced only when it is named and
 * `--overwrite` is given.
 */

import {
    existsSync,
    mkdirSync,
    renameSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import { compareVersions } from "@sgx4u/code";
import { writeConfig } from "./config.mjs";
import { describeFailure, readFailure } from "./failure.mjs";
import { foreignGenerated, writeGenerated } from "./generated.mjs";
import { installPackages } from "./package-manager.mjs";
import { installedVersion, readManifest } from "./project.mjs";
import { collisions } from "./registry.mjs";
import { filesForApp, hashFiles, hidingFile, openApp } from "./status.mjs";

/** @typedef {import("./registry.mjs").RegistryComponentType} RegistryComponentType */

/**
 * What `add` and the commands that follow it take from outside.
 *
 * @typedef {object} AddEnvironmentType
 * @property {import("./registry.mjs").FetcherType} [fetcher] Stand-in for `fetch`, for tests.
 * @property {import("./package-manager.mjs").RunnerType} [run] Stand-in for the package manager, for tests.
 * @property {(question: string) => Promise<boolean>} [ask] Asks the user a question with yes or no. Left out when nobody can answer.
 * @property {string} [target] The version of `linen-ui` to compare with, in place of the installed one, for a dry run of an upgrade.
 */

/**
 * What an `add` that worked did, or would do in a dry run.
 *
 * @typedef {object} AddResultType
 * @property {true} ok Always true: a run that stops reports problems instead.
 * @property {"add"} command The command that ran.
 * @property {boolean} dryRun True when nothing was changed.
 * @property {string[]} added Components copied, in the order written.
 * @property {string[]} skipped Named Components that were already there and were left alone.
 * @property {string[]} installed Packages installed, as `name@version`.
 * @property {string[]} files Files written, relative to the root. A dry run leaves the generated files out.
 * @property {string[]} [notes] Packages the app has in an older version than the Components were made with. Left out when there are none.
 */

/**
 * The named Components and everything they need, each once, with what
 * a Component needs before the Component.
 *
 * @param {readonly string[]} names The Components asked for.
 * @param {readonly import("./registry.mjs").IndexEntryType[]} index The index of the registry, which says what each one needs.
 * @returns {string[]} A cycle of needs ends: each Component is listed once.
 * @example
 * withNeeds(["dialog"], await registry.index()) // ["button", "dialog"]
 */
export function withNeeds(names, index) {
    const needs = new Map(index.map((entry) => [entry.name, entry.needs]));
    /** @type {string[]} */
    const ordered = [];
    /** @type {Set<string>} */
    const visited = new Set();

    /**
     * Lists `name` after what it needs, unless it was visited before.
     *
     * @param {string} name
     * @returns {void}
     */
    const visit = (name) => {
        if (visited.has(name)) return;

        visited.add(name);
        for (const needed of needs.get(name) ?? []) visit(needed);
        ordered.push(name);
    };

    for (const name of names) visit(name);

    return ordered;
}

/**
 * Runs `add` in the app at `root`. Whatever stops it is returned as
 * problems, and a run that stops after copying says which Components it
 * copied.
 *
 * @param {object} input
 * @param {string} input.root Absolute folder of the app.
 * @param {readonly string[]} input.names The Components to add.
 * @param {{ overwrite?: boolean, dryRun?: boolean }} input.flags `overwrite` replaces a named Component that is already there; `dryRun` changes nothing. Both are off when left out.
 * @param {AddEnvironmentType} input.environment Stand-ins for tests.
 * @returns {Promise<AddResultType | { ok: false, command: "add", problems: string[] }>}
 * @example
 * await add({ root: process.cwd(), names: ["dialog"], flags: {}, environment: {} })
 */
export async function add({ root, names, flags, environment }) {
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "add", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "add", problems });

    if (names.length === 0) {
        return stopped([
            'add needs the name of a Component, as in "add button".',
        ]);
    }
    const wanted = [...new Set(names)];

    const opened = openApp(root, environment);
    if (!opened.ok) return stopped(opened.problems);

    const { config, version, registry } = opened;
    /** @type {RegistryComponentType[]} */
    let components;
    try {
        const index = await registry.index();
        const known = new Set(index.map((entry) => entry.name));
        const unknown = wanted.filter((name) => !known.has(name));
        if (unknown.length > 0) {
            return stopped(
                unknown.map(
                    (name) =>
                        `"${name}" is not a Component of version ${version}. Run "search ${name}" to find one.`,
                ),
            );
        }

        components = await Promise.all(
            withNeeds(wanted, index).map((name) => registry.component(name)),
        );
    } catch (error) {
        return stopped([readFailure(error)]);
    }

    const untyped = components.filter(
        (component) => !config.typescript && component.javascript === undefined,
    );
    if (untyped.length > 0) {
        return stopped(
            untyped.map(
                ({ name }) =>
                    `The registry has no JavaScript form of "${name}" for version ${version}.`,
            ),
        );
    }

    const base = path.join(root, config.components);
    /**
     * Whether `name` has a folder in the app.
     *
     * @param {string} name
     * @returns {boolean}
     */
    const present = (name) => existsSync(path.join(base, name));
    const skipped = wanted.filter(
        (name) => present(name) && flags.overwrite !== true,
    );
    // A named Component is replaced only with --overwrite, and one that
    // is only needed is never replaced.
    const writing = components.filter(
        ({ name }) =>
            !present(name) ||
            (wanted.includes(name) && flags.overwrite === true),
    );

    // The user's own files are never replaced, nor left to hide a Component.
    const inTheWay = [
        ...(writing.length === 0 ? [] : foreignGenerated(root, config)).map(
            (file) =>
                `${file} is a file of yours, and the command writes a file of that name. Move or rename it, then run the command again.`,
        ),
        ...writing.flatMap(({ name }) => {
            const file = hidingFile(base, name);

            return file === undefined
                ? []
                : [
                      `${path.posix.join(config.components, file)} would hide the folder of ${name}: an import of "${name}" finds the file first. Move or rename it, then run the command again.`,
                  ];
        }),
    ];
    if (inTheWay.length > 0) return stopped(inTheWay);

    // Two Components that export one name would be imported twice in the
    // generated files.
    const clashes = collisions([
        ...Object.entries(config.installed)
            .filter(([name]) => !writing.some((item) => item.name === name))
            .map(([name, entry]) => ({ name, ...entry })),
        ...writing,
    ]);
    if (clashes.length > 0) return stopped(clashes);

    const manifest = readManifest(root, "your app");
    const listed = manifest.ok ? manifest.dependencies : {};
    /** @type {Map<string, string>} */
    const needed = new Map();
    /** @type {Set<string>} */
    const notes = new Set();
    for (const component of writing) {
        for (const [name, packageVersion] of Object.entries(
            component.packages,
        )) {
            if (!Object.hasOwn(listed, name)) {
                needed.set(name, packageVersion);
                continue;
            }

            // The app's own choice of version stays, and is only named.
            const present = installedVersion(root, name);
            if (present !== undefined && isOlder(present, packageVersion)) {
                notes.add(
                    `${name} ${present} is installed, and the Components were made with ${packageVersion}. If your build misses something of ${name}, update it.`,
                );
            }
        }
    }
    const packages = [...needed]
        .sort(([one], [other]) => (one < other ? -1 : 1))
        .map(([name, packageVersion]) => ({ name, version: packageVersion }));

    const prepared = writing.map((component) => ({
        component,
        files: filesForApp(component, config),
    }));
    const files = prepared.flatMap(({ component, files: texts }) =>
        texts.map((file) =>
            path.posix.join(config.components, component.name, file.path),
        ),
    );
    /** @type {AddResultType} */
    const result = {
        ok: true,
        command: "add",
        dryRun: flags.dryRun === true,
        added: writing.map((component) => component.name),
        skipped,
        installed: packages.map((item) => `${item.name}@${item.version}`),
        files,
        ...(notes.size === 0 ? {} : { notes: [...notes] }),
    };
    if (result.dryRun || writing.length === 0) return result;

    if (packages.length > 0) {
        try {
            installPackages({ root, packages, run: environment.run });
        } catch (error) {
            return stopped([/** @type {Error} */ (error).message]);
        }
    }

    // Each Component is written into a folder of its own beside the final
    // one and swapped in only when complete, so a failure never leaves a
    // half-written Component or loses the one that was there.
    /** @type {string[]} */
    const written = [];
    /** @type {unknown} */
    let failure;
    for (const { component, files: texts } of prepared) {
        try {
            replaceFolder(base, component.name, texts);
        } catch (error) {
            failure = error;
            break;
        }

        written.push(component.name);
        config.installed[component.name] = {
            version,
            hash: hashFiles(texts),
            nodes: [...component.nodes],
            needs: component.needs,
            ...(component.helper ? { helper: true } : {}),
        };
    }

    // The record comes last, and holds what really succeeded.
    /** @type {string[]} */
    let generated = [];
    if (written.length > 0) {
        try {
            writeConfig(root, config);
            generated = writeGenerated(root, config);
        } catch (error) {
            failure ??= error;
        }
    }
    if (failure !== undefined) {
        return stopped([
            describeFailure(failure),
            ...(written.length === 0
                ? []
                : [`Copied before it stopped: ${written.join(", ")}.`]),
        ]);
    }

    return { ...result, files: [...files, ...generated] };
}

/**
 * Writes the files of a Component into a new folder beside `name`, then
 * swaps it in. The old folder is kept until the new one is in place, and
 * put back if the swap fails. One that cannot be deleted after the swap is
 * left beside the new one, and the next swap of the Component deletes it.
 *
 * @param {string} base Absolute folder that holds the Components.
 * @param {string} name The Component.
 * @param {readonly { path: string, text: string }[]} texts The files to write.
 * @returns {void}
 * @throws {Error} When a file cannot be written or the folder cannot be swapped; the Component is as it was then.
 */
function replaceFolder(base, name, texts) {
    const folder = path.join(base, name);
    const fresh = path.join(base, `.${name}.linen-new`);
    const old = path.join(base, `.${name}.linen-old`);

    rmSync(fresh, { recursive: true, force: true });
    rmSync(old, { recursive: true, force: true });
    try {
        mkdirSync(fresh, { recursive: true });
        for (const file of texts) {
            writeFileSync(path.join(fresh, file.path), file.text);
        }
        if (existsSync(folder)) renameSync(folder, old);
        renameSync(fresh, folder);
    } catch (error) {
        if (existsSync(old)) renameSync(old, folder);
        rmSync(fresh, { recursive: true, force: true });
        throw error;
    }

    try {
        rmSync(old, { recursive: true, force: true });
    } catch {
        // The new Component is in place, so the swap worked.
    }
}

/**
 * Whether a version comes before another. A prerelease counts as the
 * version it leads to.
 *
 * @param {string} version
 * @param {string} other
 * @returns {boolean}
 * @example
 * isOlder("0.9.0", "0.10.0") // true
 */
export function isOlder(version, other) {
    /** The numbers of a version, without what follows `-` or `+`. */
    const [one = "", two = ""] = [version, other].map(
        (text) => text.split(/[-+]/)[0],
    );

    return compareVersions({ first: one, second: two }) === -1;
}
