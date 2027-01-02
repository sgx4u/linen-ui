/**
 * The commands that look after Components an app already has: `diff`,
 * `update`, `list`, `remove` and `doctor`.
 */

import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { add } from "./add.mjs";
import { readConfig, writeConfig } from "./config.mjs";
import { describeFailure } from "./failure.mjs";
import { staleGenerated, writeGenerated } from "./generated.mjs";
import { aliasNotes, aliasOf } from "./init.mjs";
import {
    inspectPackage,
    inspectProject,
    installedVersion,
    isFile,
} from "./project.mjs";
import {
    hidingFile,
    isEdited,
    notInApp,
    openApp,
    statuses,
} from "./status.mjs";
import { themeProblem } from "./theme-command.mjs";

/** @typedef {import("./add.mjs").AddEnvironmentType} AddEnvironmentType */
/** @typedef {import("./status.mjs").ComponentStatusType} ComponentStatusType */

/**
 * Where the Components of the app at `root` live: the app itself, or
 * the shared package its `linen.config.json` names. Every command but `init`,
 * `doctor` and `theme` works there.
 *
 * @param {string} root Absolute folder the command runs in.
 * @returns {{ ok: true, root: string } | { ok: false, problems: string[] }} `root` itself when its `linen.config.json` is missing or not valid. `ok: false` when the named package is not set up, or its `linen.config.json` is not valid.
 */
export function componentsRoot(root) {
    const read = readConfig(root);
    if (!read.ok || read.config.shared === undefined) return { ok: true, root };

    const shared = path.resolve(root, read.config.shared);
    const there = readConfig(shared);
    if (!there.ok && !there.missing) {
        return {
            ok: false,
            problems: [`In ${read.config.shared}: ${there.problem}`],
        };
    }
    if (!there.ok || there.config.framework !== "package") {
        return {
            ok: false,
            problems: [
                `${read.config.shared}, which linen.config.json names as the shared package, is not set up. Run "npx linen-ui init --package" in it.`,
            ],
        };
    }

    return { ok: true, root: shared };
}

/**
 * `diff`: what the registry would change in each copied Component.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`.
 * @param {readonly string[]} input.names Empty for every copied Component.
 * @param {AddEnvironmentType} input.environment Stand-ins for tests.
 * @returns {Promise<{ ok: true, command: "diff", components: ComponentStatusType[] } | { ok: false, command: "diff", problems: string[] }>}
 */
export async function diff({ root, names, environment }) {
    const opened = openApp(root, environment);
    if (!opened.ok)
        return { ok: false, command: "diff", problems: opened.problems };

    const read = await statuses({ root, opened, names });
    if (!read.ok)
        return { ok: false, command: "diff", problems: read.problems };

    return { ok: true, command: "diff", components: read.statuses };
}

/**
 * What an `update` that worked did, or would do in a dry run.
 *
 * @typedef {object} UpdateResultType
 * @property {true} ok Always true: a run that stops reports problems instead.
 * @property {"update"} command The command that ran.
 * @property {boolean} dryRun True when nothing was changed.
 * @property {string[]} updated Components replaced or put back.
 * @property {string[]} added Components copied because a replaced one newly needs them.
 * @property {{ name: string, state: string }[]} kept Components left alone because they are edited, or because the registry no longer has them.
 * @property {string[]} installed Packages installed, as `name@version`.
 * @property {string[]} files Files written, relative to the root. A dry run lists a generated file only when it is edited or gone.
 * @property {string[]} [notes] Packages the app has in an older version than the Components were made with. Left out when there are none.
 */

/**
 * `update`: replaces each copied Component the registry changed and
 * the app did not edit, and puts back one whose folder is gone. An edited
 * one, and one the registry no longer has, is kept; `--overwrite` replaces
 * an edited one. One whose files equal the registry's is recorded anew.
 * What a replaced Component newly needs is added. The record of an
 * unchanged Component, and of one the registry no longer has, moves on to
 * the installed version, and a generated file that was edited or deleted
 * is written again.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`.
 * @param {readonly string[]} input.names Empty for every copied Component.
 * @param {{ overwrite?: boolean, dryRun?: boolean }} input.flags `overwrite` also replaces edited Components; `dryRun` changes nothing. Both are off when left out.
 * @param {AddEnvironmentType} input.environment Stand-ins for tests.
 * @returns {Promise<UpdateResultType | { ok: false, command: "update", problems: string[] }>}
 */
export async function update({ root, names, flags, environment }) {
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "update", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "update", problems });

    const opened = openApp(root, environment);
    if (!opened.ok) return stopped(opened.problems);

    const read = await statuses({ root, opened, names, withDiff: false });
    if (!read.ok) return stopped(read.problems);

    /**
     * Whether the files of a Component are not the ones that were recorded.
     *
     * @param {string} name
     * @returns {boolean}
     */
    const handMade = (name) =>
        isEdited({
            folder: path.join(root, opened.config.components, name),
            recorded: opened.config.installed[name]?.hash,
        });
    const replace = read.statuses.filter(
        ({ name, state }) =>
            state === "behind" ||
            state === "missing" ||
            // The registry's change, made by hand: this records it.
            (state === "current" && handMade(name)) ||
            (flags.overwrite === true &&
                (state === "edited" || state === "edited-behind")),
    );
    const kept = read.statuses
        .filter(
            ({ state }) =>
                state === "edited" ||
                state === "edited-behind" ||
                state === "gone",
        )
        .filter((status) => !replace.includes(status))
        .map(({ name, state }) => ({ name, state }));
    const targets = replace.map((status) => status.name);

    const added =
        targets.length === 0
            ? {
                  ok: /** @type {const} */ (true),
                  added: [],
                  installed: [],
                  files: [],
                  notes: undefined,
              }
            : await add({
                  root,
                  names: targets,
                  flags: { overwrite: true, dryRun: flags.dryRun === true },
                  environment,
              });
    if (!added.ok) return stopped(added.problems);

    // The new version has nothing for these: only their record moves on to
    // the version the app now has, so `doctor` stops naming them. `add` may
    // have written the record, so it is read again.
    const settled = read.statuses.filter(
        ({ name, state }) =>
            (state === "current" || state === "edited" || state === "gone") &&
            opened.config.installed[name]?.version !== opened.version,
    );
    const fresh = readConfig(root);
    if (settled.length > 0 && flags.dryRun !== true && fresh.ok) {
        for (const { name } of settled) {
            const entry = fresh.config.installed[name];
            if (entry !== undefined) entry.version = opened.version;
        }
        writeConfig(root, fresh.config);
    }

    // Also with nothing to replace: a generated file may be edited or gone.
    const stale = fresh.ok ? staleGenerated(root, fresh.config) : [];
    if (stale.length > 0 && flags.dryRun !== true && fresh.ok) {
        writeGenerated(root, fresh.config);
    }

    return {
        ok: true,
        command: "update",
        dryRun: flags.dryRun === true,
        updated: targets,
        // What a replaced Component newly needs was copied with it.
        added: added.added.filter((name) => !targets.includes(name)),
        kept,
        installed: added.installed,
        files: [...added.files, ...stale],
        ...(added.notes === undefined ? {} : { notes: added.notes }),
    };
}

/**
 * `list`: every Component of the registry for the installed version,
 * and where each copied one stands, sorted by name. A copied one the
 * registry no longer has is listed too.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`.
 * @param {AddEnvironmentType} input.environment Stand-ins for tests.
 * @returns {Promise<{ ok: true, command: "list", version: string, components: { name: string, helper: boolean, state: string }[] } | { ok: false, command: "list", problems: string[] }>}
 */
export async function list({ root, environment }) {
    const opened = openApp(root, environment);
    if (!opened.ok)
        return { ok: false, command: "list", problems: opened.problems };

    const read = await statuses({ root, opened, names: [], withDiff: false });
    if (!read.ok)
        return { ok: false, command: "list", problems: read.problems };

    const { index } = read;
    const states = new Map(
        read.statuses.map(({ name, state }) => [name, state]),
    );
    const known = new Set(index.map((entry) => entry.name));

    return {
        ok: true,
        command: "list",
        version: opened.version,
        components: [
            ...index.map(({ name, helper }) => ({
                name,
                helper,
                state: states.get(name) ?? "not added",
            })),
            // A copied Component the registry no longer has.
            ...read.statuses
                .filter(({ name }) => !known.has(name))
                .map(({ name, state }) => ({
                    name,
                    helper: opened.config.installed[name]?.helper === true,
                    state,
                })),
        ].sort((one, other) => (one.name < other.name ? -1 : 1)),
    };
}

/**
 * `remove`: deletes a copied Component, its record and its lines in
 * the generated files. It stops when another copied Component needs
 * it, unless `--force`, and when the Component holds a change of the
 * user's, unless `--overwrite`. It then removes nothing. No package is
 * uninstalled.
 *
 * @param {object} input
 * @param {string} input.root Folder that holds the Components' `linen.config.json`.
 * @param {readonly string[]} input.names The Components to delete.
 * @param {{ force?: boolean, overwrite?: boolean, dryRun?: boolean }} input.flags `force` removes a needed Component, `overwrite` an edited one, and `dryRun` changes nothing. All are off when left out.
 * @returns {{ ok: true, command: "remove", dryRun: boolean, removed: string[], files: string[] } | { ok: false, command: "remove", problems: string[] }}
 */
export function remove({ root, names: asked, flags }) {
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "remove", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "remove", problems });

    if (asked.length === 0) {
        return stopped([
            'remove needs the name of a Component, as in "remove button".',
        ]);
    }
    const names = [...new Set(asked)];

    const read = readConfig(root);
    if (!read.ok) return stopped([read.problem]);

    const { config } = read;
    const unknown = names.filter(
        (name) => !Object.hasOwn(config.installed, name),
    );
    if (unknown.length > 0) {
        return stopped(unknown.map(notInApp));
    }

    /** @type {string[]} */
    const refused = [];
    if (flags.force !== true) {
        refused.push(
            ...names.flatMap((name) => {
                const users = Object.entries(config.installed)
                    .filter(
                        ([other, entry]) =>
                            !names.includes(other) &&
                            entry.needs.includes(name),
                    )
                    .map(([other]) => other);

                return users.length === 0
                    ? []
                    : [
                          `"${name}" is needed by ${users.join(", ")}. Remove ${users.length === 1 ? "it" : "them"} too, or use --force.`,
                      ];
            }),
        );
    }
    if (flags.overwrite !== true) {
        refused.push(
            ...names
                .filter((name) =>
                    isEdited({
                        folder: path.join(root, config.components, name),
                        recorded: config.installed[name]?.hash,
                    }),
                )
                .map(
                    (name) =>
                        `"${name}" has changes of yours (or files or folders you added). Nothing was removed. Use --overwrite to remove it anyway.`,
                ),
        );
    }
    if (refused.length > 0) return stopped(refused);

    if (flags.dryRun === true) {
        return {
            ok: true,
            command: "remove",
            dryRun: true,
            removed: names,
            files: [],
        };
    }

    // The folders go first and the record is written last, holding only
    // what really went.
    /** @type {string[]} */
    const removed = [];
    /** @type {unknown} */
    let failure;
    for (const name of names) {
        try {
            rmSync(path.join(root, config.components, name), {
                recursive: true,
                force: true,
            });
        } catch (error) {
            failure = error;
            break;
        }

        delete config.installed[name];
        removed.push(name);
    }

    /** @type {string[]} */
    let files = [];
    if (removed.length > 0) {
        try {
            writeConfig(root, config);
            files = writeGenerated(root, config);
        } catch (error) {
            failure ??= error;
        }
    }
    if (failure !== undefined) {
        return stopped([
            describeFailure(failure),
            ...(removed.length === 0
                ? []
                : [`Removed before it stopped: ${removed.join(", ")}.`]),
        ]);
    }

    return { ok: true, command: "remove", dryRun: false, removed, files };
}

/** @typedef {{ ok: true, command: "doctor", notes?: string[] } | { ok: false, command: "doctor", problems: string[], notes?: string[] }} DoctorResultType */

/**
 * `doctor`: runs the checks of `init` again and looks at what the app
 * has copied. It reads only the app and its shared package, never the
 * network, and changes nothing.
 *
 * @param {object} input
 * @param {string} input.root Absolute folder of the app or shared package.
 * @returns {DoctorResultType} `ok: false` when something is wrong, with each finding as a problem. `notes` are things that are not wrong but worth knowing, and are left out when there are none.
 * @decision An edited Component copied for another version is a note, because
 * a user who merged the registry's change by hand has nothing left to do, and
 * `doctor` cannot see that without the registry.
 */
export function doctor({ root }) {
    /** @type {string[]} */
    const findings = [];
    /** @type {string[]} */
    const notes = [];

    const read = readConfig(root);
    const inspected =
        read.ok && read.config.framework === "package"
            ? inspectPackage(root)
            : inspectProject(
                  root,
                  read.ok ? read.config.css : undefined,
                  read.ok ? aliasOf(read.config) : undefined,
              );
    if (!inspected.ok) findings.push(...inspected.problems);
    if (!read.ok) {
        return {
            ok: false,
            command: "doctor",
            problems: [...findings, read.problem],
        };
    }

    const { config } = read;
    if (inspected.ok) {
        notes.push(...aliasNotes(root, inspected.project, config));
    }
    if (config.shared !== undefined) {
        // The Components are in the shared package, so it is checked too.
        const target = componentsRoot(root);
        if (target.ok) {
            const there = doctor({ root: target.root });
            /** The sentence with the package it is about in front. */
            const named = (/** @type {string} */ sentence) =>
                `In ${config.shared}: ${sentence}`;
            if (!there.ok) findings.push(...there.problems.map(named));
            notes.push(...(there.notes ?? []).map(named));
        } else {
            findings.push(...target.problems);
        }
    }
    const version = installedVersion(root);
    if (version === undefined) {
        findings.push("linen-ui is not installed. Install your packages.");
    }
    if (config.framework !== "package") {
        const stylesheet = path.join(root, config.css);
        const problem = isFile(stylesheet)
            ? themeProblem(readFileSync(stylesheet, "utf8"), config.css)
            : `${config.css}, which linen.config.json names, was not found.`;
        if (problem !== undefined) findings.push(problem);
    }

    if (config.shared !== undefined) {
        // The Components and their record are in the shared package.
        if (Object.keys(config.installed).length > 0) {
            findings.push(
                `linen.config.json lists copied Components, but this app keeps them in the shared package ${config.shared}, which has its own record. Empty "installed" here.`,
            );
        }

        return outcome(findings, notes);
    }

    /**
     * Whether the folder of the Component `name` is there.
     *
     * @param {string} name
     * @returns {boolean}
     */
    const present = (name) =>
        existsSync(path.join(root, config.components, name));

    for (const [name, entry] of Object.entries(config.installed)) {
        if (!present(name)) {
            findings.push(
                `${name} is recorded in linen.config.json, but its folder is gone. Run "add ${name}" or "remove ${name}".`,
            );
            continue;
        }

        const hiding = hidingFile(path.join(root, config.components), name);
        if (hiding !== undefined) {
            findings.push(
                `${path.posix.join(config.components, hiding)} hides the folder of ${name}: an import of "${name}" finds the file first. Move or rename it.`,
            );
        }

        for (const needed of entry.needs) {
            // The folder decides: a Component the user already had is theirs.
            if (!present(needed)) {
                findings.push(
                    `${name} needs ${needed}, which is missing. Run "add ${needed}".`,
                );
            } else if (!Object.hasOwn(config.installed, needed)) {
                notes.push(
                    `${name} needs ${needed}. Its folder is there, but linen.config.json does not record it: it is your own folder, so no command tracks, updates or removes it.`,
                );
            }
        }

        if (version !== undefined && entry.version !== version) {
            const copied = `${name} was copied for linen-ui ${entry.version}, and the app has ${version}.`;
            const edited = isEdited({
                folder: path.join(root, config.components, name),
                recorded: entry.hash,
            });
            if (edited) {
                notes.push(
                    `${copied} You edited it, so run "diff ${name}" to see what the registry would change.`,
                );
            } else findings.push(`${copied} Run "update ${name}".`);
        }
    }

    for (const file of staleGenerated(root, config)) {
        findings.push(
            `${file} is out of step with linen.config.json. Run "update" to write it again.`,
        );
    }

    return outcome(findings, notes);
}

/**
 * The result of `doctor`, with each note once.
 *
 * @param {string[]} findings What is wrong.
 * @param {string[]} notes What is not wrong but worth knowing.
 * @returns {DoctorResultType}
 */
function outcome(findings, notes) {
    const extra = notes.length === 0 ? {} : { notes: [...new Set(notes)] };

    return findings.length === 0
        ? { ok: true, command: "doctor", ...extra }
        : { ok: false, command: "doctor", problems: findings, ...extra };
}
