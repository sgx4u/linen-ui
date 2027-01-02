/**
 * Helpers for the tests of the command: a copy of a fixture app in a
 * temporary folder, and a stand-in for the package manager. Not part of
 * the command.
 */

import {
    appendFileSync,
    cpSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { runCli } from "./cli.mjs";

/** @type {string[]} */
const temporaryFolders = [];
process.on("exit", () => {
    for (const folder of temporaryFolders) {
        rmSync(folder, { recursive: true, force: true });
    }
});

/**
 * Makes a new temporary folder, which is deleted when the test file ends.
 *
 * @param {string} name What its name says it is for.
 * @param {string} [parent] The folder it is made in.
 * @returns {string} Absolute folder.
 */
export function temporaryFolder(name, parent = tmpdir()) {
    const folder = mkdtempSync(path.join(parent, `linen-${name}-`));
    temporaryFolders.push(folder);

    return folder;
}

/**
 * Makes a temporary folder for a package that ships the command. It is inside
 * this package, so the command finds the packages it imports.
 *
 * @param {string} name What its name says it is for.
 * @returns {string} Absolute folder.
 */
export function shippedPackageFolder(name) {
    const parent = path.join(
        import.meta.dirname,
        "..",
        "node_modules",
        ".cache",
    );
    mkdirSync(parent, { recursive: true });

    return temporaryFolder(name, parent);
}

const fixtures = path.join(import.meta.dirname, "..", "fixtures");

/**
 * Copies a fixture app into a new temporary folder.
 *
 * @param {string} name Folder under `fixtures/`.
 * @returns {string} Absolute folder of the copy.
 */
export function fixtureApp(name) {
    const root = temporaryFolder(`cli-${name}`);
    cpSync(path.join(fixtures, name), root, { recursive: true });

    return root;
}

/**
 * Reads a file of the app as text.
 *
 * @param {string} root Folder of the app.
 * @param {string} file Relative to the root.
 * @returns {string}
 */
export function read(root, file) {
    return readFileSync(path.join(root, file), "utf8");
}

/**
 * Changes the app's `package.json`.
 *
 * @param {string} root Folder of the app.
 * @param {(manifest: Record<string, any>) => void} change Edits the parsed manifest in place.
 * @returns {void}
 */
export function editManifest(root, change) {
    const manifest = JSON.parse(read(root, "package.json"));
    change(manifest);
    writeFileSync(path.join(root, "package.json"), JSON.stringify(manifest));
}

/**
 * A stand-in for the package manager that records each command and
 * succeeds, or fails when `status` says so.
 *
 * @param {number} [status] The exit status each command returns.
 * @returns {{ calls: { file: string, args: readonly string[], cwd: string }[], run: import("./package-manager.mjs").RunnerType }}
 */
export function fakeRunner(status = 0) {
    /** @type {{ file: string, args: readonly string[], cwd: string }[]} */
    const calls = [];

    return {
        calls,
        run(file, args, cwd) {
            calls.push({ file, args, cwd });

            return { status };
        },
    };
}

/** The small theme of a test, as an app gets it. */
export const testTheme = "@theme inline {\n    --color-primary-accent: red;\n}\n";

/**
 * The environment of a test: a version and a small theme.
 *
 * @param {import("./package-manager.mjs").RunnerType} [run] Stand-in for the package manager.
 * @returns {import("./init.mjs").EnvironmentType}
 */
export function testEnvironment(run) {
    return {
        version: "1.2.3",
        themeCss: `@import "tailwindcss";\n\n${testTheme}`,
        ...(run === undefined ? {} : { run }),
    };
}

/**
 * Puts a version of `linen-ui` into the app's `node_modules`, as an
 * install would.
 *
 * @param {string} root Folder of the app.
 * @param {string} version The version it reports.
 * @returns {void}
 */
export function installLibrary(root, version) {
    const folder = path.join(root, "node_modules", "linen-ui");
    mkdirSync(folder, { recursive: true });
    writeFileSync(
        path.join(folder, "package.json"),
        JSON.stringify({ name: "linen-ui", version }),
    );
}

/**
 * One Component of a test registry.
 *
 * @param {string} name Its folder name, which also names its files and exports.
 * @param {Partial<import("./registry.mjs").RegistryComponentType>} [extra] Fields that replace the defaults.
 * @returns {import("./registry.mjs").RegistryComponentType}
 */
export function registryComponent(name, extra = {}) {
    return {
        name,
        version: "1.2.3",
        nodes: [
            {
                type: name.charAt(0).toUpperCase() + name.slice(1),
                definition: `${name}Definition`,
                definitionFile: `${name}-definition`,
            },
        ],
        helper: false,
        needs: [],
        packages: {},
        typescript: [
            {
                path: `${name}.tsx`,
                text: `export function ${name}() {\n    return null;\n}\n`,
            },
            {
                path: `${name}-definition.ts`,
                text: `export const ${name}Definition = { name: "${name}" };\n`,
            },
            { path: "index.ts", text: `export * from "./${name}";\n` },
        ],
        ...extra,
    };
}

/**
 * Writes a registry of one version into a temporary folder.
 *
 * @param {readonly import("./registry.mjs").RegistryComponentType[]} components What it holds.
 * @param {string} [version] The version folder they are written under.
 * @returns {string} The `file:` address of the registry.
 */
export function localRegistry(components, version = "1.2.3") {
    const root = temporaryFolder("cli-registry");
    const folder = path.join(root, version);
    mkdirSync(folder);
    writeFileSync(
        path.join(folder, "index.json"),
        JSON.stringify({
            version,
            components: components.map(
                ({ name, description, helper, needs }) => ({
                    name,
                    description,
                    helper,
                    needs,
                }),
            ),
        }),
    );
    for (const component of components) {
        writeFileSync(
            path.join(folder, `${component.name}.json`),
            JSON.stringify(component),
        );
    }

    return pathToFileURL(root).href;
}

/**
 * A fixture app with version 1.2.3 of the library installed and a written
 * `linen.config.json` that points at a test registry, and the test theme in its
 * stylesheet, as `init` leaves it.
 *
 * @param {readonly import("./registry.mjs").RegistryComponentType[]} components What the registry holds.
 * @param {string} [fixture] Folder under `fixtures/`.
 * @returns {string} Absolute folder of the app.
 */
export function appWithRegistry(components, fixture = "next") {
    const root = fixtureApp(fixture);
    installLibrary(root, "1.2.3");
    appendFileSync(path.join(root, "src/app/globals.css"), testTheme);
    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({
            $schema: "x",
            framework: "next",
            typescript: true,
            components: "src/components/ui",
            alias: "@/components/ui",
            css: "src/app/globals.css",
            registry: localRegistry(components),
            installed: {},
        }),
    );

    return root;
}

/**
 * Runs the command, and leaves out of its text the line that names a
 * registry other than the official one. A test registry is such a registry,
 * so every command that reads it prints that line last.
 *
 * @param {Parameters<typeof runCli>} input
 * @returns {ReturnType<typeof runCli>}
 */
export async function runCliWithoutNote(...input) {
    const { code, output } = await runCli(...input);

    return {
        code,
        output: output.replace(/^Note: Components come from .*\n/mu, ""),
    };
}
