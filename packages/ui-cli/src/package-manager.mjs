/**
 * Installs packages with the app's own package manager, found from its
 * lockfile. A package name or version that is not plain is refused
 * before anything runs, because on Windows the command goes through a
 * shell.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { isPlainObject } from "@sgx4u/object";
import { readJson } from "./project.mjs";

/**
 * A package manager the command can run.
 *
 * @typedef {"pnpm" | "npm" | "yarn" | "bun"} PackageManagerType
 */

/** @type {readonly (readonly [string, PackageManagerType])[]} */
const lockfiles = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["bun.lock", "bun"],
    ["bun.lockb", "bun"],
    ["package-lock.json", "npm"],
];

/** How each package manager adds a package at an exact version. */
const addArguments = {
    pnpm: ["add", "--save-exact"],
    npm: ["install", "--save-exact"],
    yarn: ["add", "--exact"],
    bun: ["add", "--exact"],
};

const packageName = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const packageVersion = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/**
 * Whether a value is a plain npm package name.
 *
 * @param {unknown} value Anything, such as a key read from a registry.
 * @returns {value is string}
 */
export function isPackageName(value) {
    return typeof value === "string" && packageName.test(value);
}

/**
 * Whether a value is an exact version, as `1.2.3` or `1.2.3-beta.1`, and
 * not a range or a tag.
 *
 * @param {unknown} value Anything, such as a value read from a registry.
 * @returns {value is string}
 */
export function isExactVersion(value) {
    return typeof value === "string" && packageVersion.test(value);
}

/**
 * The package manager of the app: the one whose lockfile is in `root`
 * or in a folder above it, as in a workspace. Without a lockfile, the
 * `packageManager` field of the nearest `package.json` that has one, in
 * the app or above it, as in the root of a workspace. Without that, npm.
 *
 * @param {string} root Absolute folder of the app.
 * @returns {PackageManagerType}
 */
export function detectPackageManager(root) {
    let folder = root;

    for (;;) {
        for (const [file, manager] of lockfiles) {
            if (existsSync(path.join(folder, file))) return manager;
        }

        const parent = path.dirname(folder);
        if (parent === folder) break;
        folder = parent;
    }

    folder = root;
    for (;;) {
        const manifest = readJson(path.join(folder, "package.json"));
        const field = isPlainObject(manifest)
            ? manifest["packageManager"]
            : undefined;
        if (typeof field === "string") {
            const name = field.split("@")[0] ?? "";
            if (Object.hasOwn(addArguments, name)) {
                return /** @type {PackageManagerType} */ (name);
            }
        }

        const parent = path.dirname(folder);
        if (parent === folder) return "npm";
        folder = parent;
    }
}

/**
 * The command that adds packages at exact versions.
 *
 * @param {PackageManagerType} manager The one the app uses.
 * @param {readonly { name: string, version: string }[]} packages Each package and its exact version.
 * @returns {{ file: string, args: string[] }}
 * @throws {Error} When a name or a version is not a plain npm name or an exact version.
 * @example
 * addCommand("pnpm", [{ name: "react", version: "19.3.1" }])
 * // { file: "pnpm", args: ["add", "--save-exact", "react@19.3.1"] }
 */
export function addCommand(manager, packages) {
    for (const { name, version } of packages) {
        if (!isPackageName(name) || !isExactVersion(version)) {
            throw new Error(
                `"${name}@${version}" is not a package name with an exact version, so it was not installed.`,
            );
        }
    }

    return {
        file: manager,
        args: [
            ...addArguments[manager],
            ...packages.map(({ name, version }) => `${name}@${version}`),
        ],
    };
}

/**
 * @callback RunnerType Runs a command in a folder.
 * @param {string} file The program to run.
 * @param {readonly string[]} args Its arguments.
 * @param {string} cwd The folder it runs in.
 * @returns {{ status: number | null, error?: Error | undefined }}
 */

/**
 * Runs a package manager and lets its output through. On Windows the
 * package managers are `.cmd` shims, which need a shell; `addCommand`
 * has already refused anything a shell would read as more than a name.
 *
 * @type {RunnerType}
 */
export function runInherit(file, args, cwd) {
    /** @type {import("node:child_process").SpawnSyncOptions} */
    const options = {
        cwd,
        // Its output goes to standard error, so `--json` stays one object.
        stdio: ["ignore", 2, 2],
    };

    // A shell takes one command line, not a list: every part is a plain
    // name or flag by now, so joining them is safe.
    return process.platform === "win32"
        ? spawnSync([file, ...args].join(" "), { ...options, shell: true })
        : spawnSync(file, args, options);
}

/**
 * Installs packages into the app.
 *
 * @param {object} input
 * @param {string} input.root Absolute folder of the app.
 * @param {readonly { name: string, version: string }[]} input.packages Each package and its exact version.
 * @param {RunnerType | undefined} [input.run] Stand-in for tests.
 * @returns {void}
 * @throws {Error} When a package is not plain, or the package manager fails or cannot start.
 */
export function installPackages({ root, packages, run = runInherit }) {
    const command = addCommand(detectPackageManager(root), packages);
    const result = run(command.file, command.args, root);

    if (result.error !== undefined || result.status !== 0) {
        throw new Error(
            `"${command.file} ${command.args.join(" ")}" failed. Run it yourself, then run the command again.`,
        );
    }
}
