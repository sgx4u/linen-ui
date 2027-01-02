/**
 * The offer of a newer `linen-ui` that `add` and `update` make before they
 * run. Nothing is upgraded without a yes: an answer to the question, or
 * `--upgrade`. Without one, the files of the installed version are used.
 */

import path from "node:path";
import { isOlder } from "./add.mjs";
import { update } from "./commands.mjs";
import { readConfig } from "./config.mjs";
import { installPackages } from "./package-manager.mjs";
import { installedVersion, majorOf, readManifest } from "./project.mjs";
import { newestVersions } from "./registry.mjs";

/**
 * What a command that can upgrade runs with.
 *
 * @typedef {object} UpgradeInputType
 * @property {string} root Folder that holds the Components' `linen.config.json`.
 * @property {string} [app] The app the command was started for, when its Components are in a shared package.
 * @property {string[]} names The names after the command.
 * @property {{ overwrite?: boolean, dryRun?: boolean, upgrade?: boolean, "no-upgrade"?: boolean }} flags `upgrade` says yes to the offer, and `no-upgrade` says no.
 * @property {import("./add.mjs").AddEnvironmentType} environment
 */

/**
 * The versions of one upgrade.
 *
 * @typedef {{ from: string, to: string }} UpgradeType
 */

/**
 * What both commands answer, as far as an upgrade adds to it.
 *
 * @typedef {{ ok: true, added: string[], installed: string[], files: string[], notes?: string[], updated?: string[], kept?: { name: string, state: string }[], upgraded?: UpgradeType }} WorkedType
 * @typedef {{ ok: false, problems: string[], notes?: string[] }} StoppedType
 */

/**
 * Makes a command offer a newer `linen-ui` of the same major first. After a
 * yes the package is upgraded, every copied Component that the user did not
 * edit is replaced, and the user is asked about each edited one that the
 * registry changed. Then the command runs, on the version the app has now.
 *
 * @template {WorkedType | StoppedType} ResultType
 * @param {(input: any) => Promise<ResultType>} run `add` or `update`.
 * @returns {(input: UpgradeInputType) => Promise<ResultType | WorkedType | StoppedType>}
 * @example
 * const addWithOffer = withUpgrade(add);
 */
export function withUpgrade(run) {
    return async (input) => {
        const { root, flags, environment } = input;
        if (flags.upgrade === true && flags["no-upgrade"] === true) {
            return stopped(["Give --upgrade or --no-upgrade, not both."]);
        }
        if (flags["no-upgrade"] === true) return run(input);

        const { offer, notes } = await findUpgrade(root, environment);
        if (offer === undefined) return withNotes(await run(input), notes);

        const { from, to } = offer;
        const ask = flags.dryRun === true ? undefined : environment.ask;
        const accepted =
            flags.upgrade === true ||
            (await ask?.(
                `linen-ui ${to} is available. You have ${from}.\nIt has fixes and improvements, and no breaking changes. Upgrade?`,
            ));
        if (accepted === undefined) {
            notes.unshift(
                `linen-ui ${to} is available, and the app has ${from}. Use --upgrade to take it, with every Component you did not edit.`,
            );
        }
        if (accepted !== true) return withNotes(await run(input), notes);

        return upgrade({ run, input, offer, notes });
    };
}

/**
 * Looks for a newer version than the app has.
 *
 * @param {string} root
 * @param {import("./add.mjs").AddEnvironmentType} environment
 * @returns {Promise<{ offer?: UpgradeType, notes: string[] }>} `offer` is a newer version of the same major. A newer major is only a note, because it can break the app. Nothing at all when the registry does not say, so it never stops a command.
 */
async function findUpgrade(root, environment) {
    const read = readConfig(root);
    const from = installedVersion(root);
    const major = from === undefined ? undefined : majorOf(from);
    if (!read.ok || from === undefined || major === undefined) {
        return { notes: [] };
    }

    const newest = await newestVersions({
        address: read.config.registry,
        fetcher: environment.fetcher,
    });
    const to = newest.get(major);
    const last = Math.max(major, ...newest.keys());
    const notes =
        last === major
            ? []
            : [
                  `linen-ui ${newest.get(last)} is a new major version. It can have breaking changes, so read its changelog before you install it.`,
              ];

    return to !== undefined && isOlder(from, to)
        ? { offer: { from, to }, notes }
        : { notes };
}

/**
 * Upgrades the package and the copied Components, then runs the command.
 *
 * @param {object} work
 * @param {(input: any) => Promise<any>} work.run
 * @param {UpgradeInputType} work.input
 * @param {UpgradeType} work.offer
 * @param {string[]} work.notes
 * @returns {Promise<WorkedType | StoppedType>}
 */
async function upgrade({ run, input, offer, notes }) {
    const { root, app = root, flags, environment } = input;
    const dryRun = flags.dryRun === true;
    // A dry run installs nothing, so it is told which version to compare with.
    const on = dryRun ? { ...environment, target: offer.to } : environment;

    if (app !== root) {
        notes.push(
            `Other apps that use the shared package ${path.basename(root)} need linen-ui ${offer.to} too.`,
        );
    }
    if (!dryRun) {
        try {
            for (const folder of new Set([root, app])) {
                if (folder !== root && !listsLibrary(folder)) continue;

                installPackages({
                    root: folder,
                    packages: [{ name: "linen-ui", version: offer.to }],
                    run: environment.run,
                });
            }
        } catch (error) {
            return stopped([/** @type {Error} */ (error).message]);
        }
        const now = installedVersion(root);
        if (now !== offer.to) {
            return stopped([
                `linen-ui ${offer.to} was installed, but the app still finds ${now ?? "none"}. Install your packages, then run the command again.`,
            ]);
        }
    }

    /** @type {WorkedType[]} */
    const done = [];
    const all = await update({
        root,
        names: [],
        flags: { dryRun },
        environment: on,
    });
    if (!all.ok) return stoppedAfter(offer, dryRun, all.problems);
    done.push(all);

    /** @type {string[]} */
    const overwritten = [];
    for (const { name, state } of all.kept) {
        // One that the registry did not change has nothing new to take.
        if (state !== "edited-behind" || dryRun) continue;

        const agreed = await environment.ask?.(
            `${name} has changes of yours, and there is a newer version of it. Overwrite your changes?`,
        );
        if (agreed === true) overwritten.push(name);
    }
    if (overwritten.length > 0) {
        const replaced = await update({
            root,
            names: overwritten,
            flags: { overwrite: true },
            environment: on,
        });
        if (!replaced.ok) return stoppedAfter(offer, dryRun, replaced.problems);
        done.push(replaced);
    }

    const last = await run({ ...input, environment: on });
    if (!last.ok) return stoppedAfter(offer, dryRun, last.problems);
    done.push(last);

    /** @param {"added" | "updated" | "installed" | "files"} key */
    const joined = (key) => [
        ...new Set(done.flatMap((result) => result[key] ?? [])),
    ];
    const updated = joined("updated");
    const kept = all.kept.filter(
        ({ name, state }) =>
            state !== "edited" &&
            !updated.includes(name) &&
            !last.added.includes(name),
    );

    return withNotes(
        {
            ...last,
            upgraded: offer,
            updated,
            kept,
            added: joined("added").filter((name) => !updated.includes(name)),
            installed: joined("installed"),
            files: joined("files"),
        },
        [...new Set([...notes, ...done.flatMap((one) => one.notes ?? [])])],
    );
}

/**
 * Whether an app names `linen-ui` in its own `package.json`.
 *
 * @param {string} root
 * @returns {boolean}
 */
function listsLibrary(root) {
    const manifest = readManifest(root, "your app");

    return manifest.ok && Object.hasOwn(manifest.dependencies, "linen-ui");
}

/**
 * A result with notes in front of its own, each once.
 *
 * @template {{ notes?: string[] }} ResultType
 * @param {ResultType} result
 * @param {readonly string[]} notes
 * @returns {ResultType}
 */
function withNotes(result, notes) {
    return notes.length === 0
        ? result
        : {
              ...result,
              notes: [...new Set([...notes, ...(result.notes ?? [])])],
          };
}

/**
 * @param {string[]} problems
 * @returns {StoppedType}
 */
function stopped(problems) {
    return { ok: false, problems };
}

/**
 * The result of a run that stops when the package is already upgraded.
 *
 * @param {UpgradeType} offer
 * @param {boolean} dryRun
 * @param {readonly string[]} problems
 * @returns {StoppedType}
 */
function stoppedAfter({ from, to }, dryRun, problems) {
    return stopped([
        ...problems,
        ...(dryRun
            ? []
            : [
                  `linen-ui was upgraded from ${from} to ${to} before it stopped.`,
              ]),
    ]);
}
