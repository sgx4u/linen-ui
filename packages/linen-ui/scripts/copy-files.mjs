/**
 * Copies into `dist` what ships as it is, after tsdown has built the library:
 * the command and the theme. The command lives in the sibling folder
 * `packages/ui-cli`, as plain modules that use Node built-ins and the toolkit,
 * which the package depends on, so there is nothing to bundle. Its tests stay
 * behind. The package's `bin` points at `dist/cli/cli.mjs`. The theme lives in
 * `packages/ui-core/styles`, and the command reads it from `dist/styles`.
 */

import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Whether a file of the command's source ships: a module that is not a
 * test and not a test helper.
 *
 * @param {string} fileName
 * @returns {boolean}
 * @example
 * shipsWithCommand("init.test.mjs") // false
 */
export function shipsWithCommand(fileName) {
    return (
        fileName.endsWith(".mjs") &&
        !fileName.endsWith(".test.mjs") &&
        fileName !== "testing.mjs"
    );
}

/**
 * Replaces `dist/cli` of a package with the command's modules.
 *
 * @param {string} packageDirectory Absolute folder of `linen-ui`.
 * @param {string} cliDirectory Absolute folder of `packages/ui-cli`.
 * @returns {string[]} The module names copied, sorted.
 * @example
 * copyCli(libraryPackage, path.join(libraryPackage, "..", "ui-cli"))
 */
export function copyCli(packageDirectory, cliDirectory) {
    const target = path.join(packageDirectory, "dist", "cli");
    const source = path.join(cliDirectory, "src");
    const files = readdirSync(source).filter(shipsWithCommand).sort();

    rmSync(target, { recursive: true, force: true });
    mkdirSync(target, { recursive: true });
    for (const file of files) {
        cpSync(path.join(source, file), path.join(target, file));
    }

    return files;
}

/**
 * Replaces `dist/styles` of a package with the theme.
 *
 * @param {string} packageDirectory Absolute folder of `linen-ui`.
 * @param {string} coreDirectory Absolute folder of `packages/ui-core`.
 * @example
 * copyTheme(libraryPackage, path.join(libraryPackage, "..", "ui-core"))
 */
export function copyTheme(packageDirectory, coreDirectory) {
    const target = path.join(packageDirectory, "dist", "styles");

    rmSync(target, { recursive: true, force: true });
    cpSync(path.join(coreDirectory, "styles"), target, { recursive: true });
}

if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    const packageDirectory = path.join(import.meta.dirname, "..");
    copyCli(packageDirectory, path.join(packageDirectory, "..", "ui-cli"));
    copyTheme(packageDirectory, path.join(packageDirectory, "..", "ui-core"));
}
