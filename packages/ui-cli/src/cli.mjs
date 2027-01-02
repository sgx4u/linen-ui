#!/usr/bin/env node
/**
 * The command of `linen-ui`: `npx linen-ui <command>`. It uses
 * Node built-ins and the toolkit only, and with `--json` prints one JSON object
 * and nothing else. It asks only before an upgrade, and only a person at a
 * terminal. No library entry imports this file.
 */

import { readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { add } from "./add.mjs";
import { describeFailure } from "./failure.mjs";
import {
    componentsRoot,
    diff,
    doctor,
    list,
    remove,
    update,
} from "./commands.mjs";
import { registryNote } from "./config.mjs";
import { init } from "./init.mjs";
import { docs, search } from "./library.mjs";
import { serve } from "./mcp.mjs";
import { theme, themePage } from "./theme-command.mjs";
import { withUpgrade } from "./upgrade.mjs";

/**
 * Everything the command takes from outside: its own version and theme,
 * and the stand-ins of a test.
 *
 * @typedef {import("./init.mjs").EnvironmentType & import("./add.mjs").AddEnvironmentType} EnvironmentType
 */

const help = `Usage: npx linen-ui <command> [options]

Commands:
  init            Check this app, install linen-ui, copy the theme into its stylesheet and write linen.config.json
  add <name...>   Copy Components into this app, with what they need
  list            Show every Component, and where each copied one stands
  diff [name...]  Show what the registry would change in copied Components
  update [name...]  Replace copied Components the registry changed and you did not edit
  remove <name...>  Delete copied Components
  doctor          Check the app and what it has copied
  search <words...>  Find Components by name or by what they do
  docs <name...>  Show the Props, the parts and an example of Components
  theme [code]    Put a theme preset into the stylesheet, by code or by name; without one, list the presets
  mcp             Serve these commands to an AI coding tool, over the Model Context Protocol

Options for every command:
  --cwd <folder>  Run in this folder instead of the current one
  --json          Print one JSON object and nothing else
  -h, --help      Show this help
  -v, --version   Show the version

A command takes only the options listed for it. list, diff, doctor, search and
docs take only the options for every command, and mcp takes only --cwd; any
other option is refused.

Options for init:
  --components <folder>  Where Components go (default: components/ui in the source folder)
  --alias <path>         Import path of that folder (default: from the paths of tsconfig.json; name it here when it has none)
  --css <file>           The global stylesheet (default: the first one found, such as src/app/globals.css or src/index.css)
  --package              Set up a shared package of a workspace, which holds the Components
  --shared <folder>      In an app of a workspace: the shared package that holds the Components
  --theme <code>         A theme preset for the stylesheet, by code or by name

Options for add and update:
  --overwrite     Replace a Component that is already there, or that you edited
  --dry-run       Show what would be done and change nothing
  --upgrade       Upgrade linen-ui first when there is a newer version of the same major, with every Component you did not edit
  --no-upgrade    Use the installed version, and do not ask

Options for remove:
  --force         Remove a Component that another copied Component needs
  --overwrite     Remove a Component that you edited, or put files into
  --dry-run       Show what would be removed and change nothing

Options for theme:
  --overwrite     Replace a preset that you edited
  --dry-run       Show what would be done and change nothing`;

/**
 * What one run of the command comes to.
 *
 * @typedef {object} OutcomeType
 * @property {number} code The exit code.
 * @property {string} output What to print on standard output.
 */

/**
 * What a command returns: its result, or the problems it stopped with.
 *
 * @typedef {{ ok: boolean, problems?: string[], notes?: string[] }} ResultType
 */

/**
 * What a command gets to run with.
 *
 * @typedef {object} RunType
 * @property {string} root The folder the command works in.
 * @property {string} app The folder the command was started for. It differs from `root` when the Components are in a shared package.
 * @property {string[]} names The names after the command.
 * @property {import("./init.mjs").InitFlagsType & { force?: boolean, overwrite?: boolean, dryRun?: boolean, upgrade?: boolean, "no-upgrade"?: boolean }} flags The options that were given.
 * @property {EnvironmentType} environment The package's version and theme.
 */

/**
 * One command of the command line.
 *
 * @typedef {object} CommandType
 * @property {string[]} options The options it takes, besides `--cwd`, `--json`, `--help` and `--version`.
 * @property {boolean} takesNames Whether names of Components may follow it.
 * @property {"app" | "components"} place Whether it works in the app itself, or where the Components are, which can be a shared package.
 * @property {(run: RunType) => ResultType | Promise<ResultType>} run
 * @property {(result: any) => string[]} lines What it did, as lines for a person. Called only when it worked.
 */

/** @type {Record<string, CommandType>} */
const commands = {
    init: {
        options: ["components", "alias", "css", "package", "shared", "theme"],
        takesNames: false,
        place: "app",
        run: init,
        lines: initLines,
    },
    add: {
        options: ["overwrite", "dry-run", "upgrade", "no-upgrade"],
        takesNames: true,
        place: "components",
        run: withUpgrade(add),
        lines: addLines,
    },
    list: {
        options: [],
        takesNames: false,
        place: "components",
        run: list,
        lines: listLines,
    },
    diff: {
        options: [],
        takesNames: true,
        place: "components",
        run: diff,
        lines: diffLines,
    },
    update: {
        options: ["overwrite", "dry-run", "upgrade", "no-upgrade"],
        takesNames: true,
        place: "components",
        run: withUpgrade(update),
        lines: updateLines,
    },
    remove: {
        options: ["force", "overwrite", "dry-run"],
        takesNames: true,
        place: "components",
        run: remove,
        lines: ({ dryRun, removed }) =>
            nameLines(dryRun, "Removed", "remove", removed),
    },
    doctor: {
        options: [],
        takesNames: false,
        place: "app",
        run: doctor,
        lines: () => ["Nothing is wrong."],
    },
    search: {
        options: [],
        takesNames: true,
        place: "components",
        run: search,
        lines: searchLines,
    },
    docs: {
        options: [],
        takesNames: true,
        place: "components",
        run: docs,
        lines: ({ components }) =>
            components.map((/** @type {{ docs: string }} */ one) =>
                one.docs.trimEnd(),
            ),
    },
    theme: {
        options: ["overwrite", "dry-run"],
        takesNames: true,
        place: "app",
        run: theme,
        lines: themeLines,
    },
};

/** Each state of a copied Component, in words. */
const stateWords = {
    current: "current",
    behind: "behind: the registry changed it",
    edited: "edited by you",
    "edited-behind": "edited by you, and the registry changed it",
    missing: "missing: its folder is gone",
    gone: "no longer in the registry",
    "not added": "",
};

/**
 * A line for each name: what was done, or what would be done in a dry run.
 *
 * @param {boolean} dryRun
 * @param {string} done The past form, such as "Added".
 * @param {string} planned The plain form, such as "add".
 * @param {readonly string[]} names
 * @returns {string[]}
 */
function nameLines(dryRun, done, planned, names) {
    return names.map((name) => `${dryRun ? `Would ${planned}` : done} ${name}`);
}

/**
 * What `init` did, as lines for a person.
 *
 * @param {import("./init.mjs").InitResultType} result What `init` returned.
 * @returns {string[]}
 */
function initLines({ installed, changed, kept, config }) {
    return [
        ...installed.map((name) => `Installed ${name}`),
        ...changed.map((file) => `Wrote ${file}`),
        ...kept.map((file) => `Kept ${file}`),
        changed.length === 0 && installed.length === 0
            ? "Nothing changed: this app is already set up."
            : config.framework === "package"
              ? `Components go in ${config.components}.`
              : config.shared === undefined
                ? `Components go in ${config.components}, imported as ${config.alias}.`
                : `Components go in the shared package ${config.shared}.`,
    ];
}

/**
 * What an upgrade adds to the result of `add` or `update`.
 *
 * @typedef {{ dryRun: boolean, upgraded?: import("./upgrade.mjs").UpgradeType, updated?: string[], kept?: { name: string, state: string }[] }} UpgradedType
 */

/**
 * The line of an upgrade, when there was one.
 *
 * @param {UpgradedType} result
 * @returns {string[]}
 */
function upgradeLines({ dryRun, upgraded }) {
    return upgraded === undefined
        ? []
        : [
              `${dryRun ? "Would upgrade" : "Upgraded"} linen-ui ${upgraded.from} to ${upgraded.to}`,
          ];
}

/**
 * Why a Component was left alone.
 *
 * @param {{ name: string, state: string }} component
 * @returns {string}
 */
function keptLine({ name, state }) {
    return state === "gone"
        ? `Kept ${name}: the registry no longer has it.`
        : `Kept ${name}: you edited it. Run "diff ${name}" to see the change, or use --overwrite.`;
}

/**
 * What `add` did, or would do, as lines for a person.
 *
 * @param {import("./add.mjs").AddResultType & UpgradedType} result What `add` returned.
 * @returns {string[]}
 */
function addLines(result) {
    const {
        dryRun,
        installed,
        added,
        skipped,
        updated = [],
        kept = [],
    } = result;

    return [
        ...upgradeLines(result),
        ...nameLines(dryRun, "Installed", "install", installed),
        ...nameLines(dryRun, "Updated", "update", updated),
        ...nameLines(dryRun, "Added", "add", added),
        ...kept.map(keptLine),
        ...skipped.map(
            (name) =>
                `Kept ${name}: it is already there. Use --overwrite to replace it.`,
        ),
    ];
}

/**
 * Where each Component of the registry stands, as lines for a person.
 *
 * @param {{ components: { name: string, state: keyof typeof stateWords }[] }} result What `list` returned.
 * @returns {string[]}
 */
function listLines({ components }) {
    const width = Math.max(0, ...components.map(({ name }) => name.length));

    return components.map(({ name, state }) =>
        `${name.padEnd(width)}  ${stateWords[state]}`.trimEnd(),
    );
}

/**
 * What `search` found, as lines for a person.
 *
 * @param {{ components: { name: string, description: string }[] }} result What `search` returned.
 * @returns {string[]}
 */
function searchLines({ components }) {
    if (components.length === 0) {
        return ['Nothing fits. Run "list" to see every Component.'];
    }
    const width = Math.max(...components.map(({ name }) => name.length));

    return components.map(({ name, description }) =>
        `${name.padEnd(width)}  ${description}`.trimEnd(),
    );
}

/**
 * What `theme` did, or would do, as lines for a person.
 *
 * @param {import("./theme-command.mjs").ThemeResultType} result What `theme` returned.
 * @returns {string[]}
 */
function themeLines({ dryRun, code, name, changed, presets }) {
    const title = name === undefined ? code : `${name} (${code})`;
    if (presets !== undefined) {
        const width = Math.max(...presets.map((preset) => preset.name.length));

        return [
            `This app has the theme ${title}. The presets are:`,
            ...presets.map(
                (preset) => `  ${preset.name.padEnd(width)}  ${preset.code}`,
            ),
            `Make your own at ${themePage}.`,
        ];
    }

    return changed.length === 0
        ? [`Nothing changed: this app has the theme ${title}.`]
        : [
              `The theme ${dryRun ? "would be" : "is"} ${title}.`,
              ...nameLines(dryRun, "Wrote", "write", changed),
          ];
}

/**
 * What the registry would change, as lines for a person.
 *
 * @param {{ components: import("./status.mjs").ComponentStatusType[] }} result What `diff` returned.
 * @returns {string[]}
 */
function diffLines({ components }) {
    const text = components.map((component) => component.diff).join("");

    return [
        ...components.map(
            ({ name, state, changed }) =>
                `${name}: ${stateWords[state]}${changed.length === 0 ? "" : ` (${changed.join(", ")})`}`,
        ),
        ...(text === "" ? [] : ["", text.trimEnd()]),
    ];
}

/**
 * What `update` did, or would do, as lines for a person.
 *
 * @param {import("./commands.mjs").UpdateResultType & UpgradedType} result What `update` returned.
 * @returns {string[]}
 */
function updateLines(result) {
    const { dryRun, installed, updated, added, kept, files } = result;

    return [
        ...upgradeLines(result),
        ...nameLines(dryRun, "Installed", "install", installed),
        ...nameLines(dryRun, "Updated", "update", updated),
        ...nameLines(dryRun, "Added", "add", added),
        ...kept.map(keptLine),
        // With nothing replaced, these are generated files put right.
        ...(updated.length === 0
            ? nameLines(dryRun, "Wrote", "write", files)
            : []),
        ...(updated.length === 0 && kept.length === 0 && files.length === 0
            ? ["Everything is current."]
            : []),
    ];
}

/**
 * The outcome of a run that worked: exit code 0, with `result` as one JSON
 * object, or `lines` and then its notes as text.
 *
 * @param {boolean} json
 * @param {{ ok: boolean, notes?: string[] | undefined, [key: string]: unknown }} result
 * @param {readonly string[]} lines
 * @returns {OutcomeType}
 */
function done(json, result, lines) {
    return {
        code: 0,
        output: json
            ? `${JSON.stringify(result)}\n`
            : `${[...lines, ...noteLines(result.notes)].join("\n")}\n`,
    };
}

/**
 * The outcome of a run that failed: exit code 1, with the problems and the
 * notes.
 *
 * @param {boolean} json
 * @param {readonly string[]} problems
 * @param {readonly string[]} [notes]
 * @returns {OutcomeType}
 */
function failed(json, problems, notes) {
    return {
        code: 1,
        output: json
            ? `${JSON.stringify({ ok: false, problems, notes })}\n`
            : `${[...problems, ...noteLines(notes)].join("\n")}\n`,
    };
}

/**
 * Each note as a line for a person.
 *
 * @param {readonly string[]} [notes]
 * @returns {string[]}
 */
function noteLines(notes = []) {
    return notes.map((note) => `Note: ${note}`);
}

/**
 * Runs the command line and returns what to print and the exit code. It
 * writes nothing to standard output itself, so a test can call it.
 *
 * @param {readonly string[]} argv The arguments after the program name.
 * @param {EnvironmentType} environment The package's version and theme.
 * @param {string} [cwd] The folder the command was started in.
 * @returns {Promise<OutcomeType>}
 * @example
 * await runCli(["init", "--json"], environment)
 */
export async function runCli(argv, environment, cwd = process.cwd()) {
    let parsed;
    try {
        parsed = parseArgs({
            args: [...argv],
            allowPositionals: true,
            options: {
                json: { type: "boolean" },
                help: { type: "boolean", short: "h" },
                version: { type: "boolean", short: "v" },
                cwd: { type: "string" },
                components: { type: "string" },
                alias: { type: "string" },
                css: { type: "string" },
                overwrite: { type: "boolean" },
                "dry-run": { type: "boolean" },
                force: { type: "boolean" },
                package: { type: "boolean" },
                shared: { type: "string" },
                theme: { type: "string" },
                upgrade: { type: "boolean" },
                "no-upgrade": { type: "boolean" },
            },
        });
    } catch (error) {
        // The arguments were not read, so `--json` is looked for by its name.
        // The parser may add a hint on a second line; the first says it all.
        const [message = ""] = /** @type {Error} */ (error).message.split("\n");

        return failed(argv.includes("--json"), [
            `${message.replace(/\.$/, "")}. Run with --help to see the options.`,
        ]);
    }

    const { values, positionals } = parsed;
    const json = values.json === true;
    const [name, ...names] = positionals;
    if (values.version === true) {
        const { version } = environment;

        return done(json, { ok: true, command: "version", version }, [version]);
    }
    if (values.help === true) {
        return done(json, { ok: true, command: "help", help }, [help]);
    }
    if (name === undefined) {
        return failed(json, [
            json
                ? "No command was given. Run with --help to see the commands."
                : help,
        ]);
    }

    if (name === "mcp") {
        return failed(json, ["mcp takes only --cwd <folder>."]);
    }
    const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
    if (command === undefined) {
        return failed(json, [
            `"${name}" is not a command. Run with --help to see the commands.`,
        ]);
    }
    const refused = Object.keys(values).filter(
        (option) => !["json", "cwd", ...command.options].includes(option),
    );
    if (refused.length > 0) {
        return failed(
            json,
            refused.map(
                (option) =>
                    `${name} does not take --${option}. Run with --help to see the options of each command.`,
            ),
        );
    }
    if (names.length > 0 && !command.takesNames) {
        return failed(json, [
            `${name} takes no name, but got "${names.join(" ")}".`,
        ]);
    }

    try {
        let root = path.resolve(cwd, values.cwd ?? ".");
        if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
            return failed(json, [
                `The folder ${root} was not found. Check the path after --cwd.`,
            ]);
        }
        const app = root;
        /** @type {string | undefined} */
        let note;
        if (command.place === "components") {
            const target = componentsRoot(root);
            if (!target.ok) return failed(json, target.problems);

            root = target.root;
            // Only `remove` reads no registry.
            if (name !== "remove") note = registryNote(root);
        }

        const result = await command.run({
            root,
            app,
            names,
            flags: { ...values, dryRun: values["dry-run"] === true },
            environment,
        });
        const notes =
            note === undefined ? result.notes : [...(result.notes ?? []), note];

        return result.ok
            ? done(json, { ...result, notes }, command.lines(result))
            : failed(json, result.problems ?? [], notes);
    } catch (error) {
        // Whatever the file system or the network refused is one sentence,
        // and `--json` still prints one object.
        return failed(json, [describeFailure(error)]);
    }
}

/**
 * What the command knows about the package it ships in: `dist/cli/` of
 * `linen-ui`, with `package.json` two folders up and the theme in `dist/styles/`.
 *
 * @param {string} cliDirectory Folder of this file.
 * @returns {EnvironmentType}
 * @throws {Error} When one of those files cannot be read or the manifest is not JSON.
 */
export function packageEnvironment(cliDirectory) {
    const manifest = JSON.parse(
        readFileSync(
            path.join(cliDirectory, "..", "..", "package.json"),
            "utf8",
        ),
    );

    return {
        version: manifest.version,
        themeCss: readFileSync(
            path.join(cliDirectory, "..", "styles", "globals.css"),
            "utf8",
        ),
    };
}

/**
 * Whether this file is the program that was started, also through the
 * link a package manager puts in `node_modules/.bin`.
 *
 * @returns {boolean}
 */
function startedDirectly() {
    try {
        return (
            process.argv[1] !== undefined &&
            realpathSync(process.argv[1]) ===
                realpathSync(fileURLToPath(import.meta.url))
        );
    } catch {
        return false;
    }
}

/**
 * Runs the command with the files of the installed package. A package
 * whose own files cannot be read is one sentence, not a stack trace.
 *
 * @param {readonly string[]} argv The arguments after the program name.
 * @param {string} cliDirectory Folder of this file.
 * @param {(question: string) => Promise<boolean>} [ask] Asks the user. Left out when nobody can answer.
 * @returns {Promise<OutcomeType>}
 */
export async function runInstalled(argv, cliDirectory, ask) {
    /** @type {EnvironmentType} */
    let environment;
    try {
        environment = packageEnvironment(cliDirectory);
    } catch {
        return failed(argv.includes("--json"), [
            "The files of linen-ui could not be read. Install the package again.",
        ]);
    }

    return runCli(argv, { ...environment, ...(ask && { ask }) });
}

/**
 * Whether the arguments start the server for AI tools, which runs until its
 * input closes. `--cwd` may stand before or after `mcp`, and anything else
 * beside it is refused as any command would.
 *
 * @param {readonly string[]} argv The arguments after the program name.
 * @returns {{ cwd: string } | undefined} The folder it works in.
 */
function serverOf(argv) {
    const words = argv.flatMap((word) =>
        word.startsWith("--cwd=") ? ["--cwd", word.slice(6)] : [word],
    );
    const option = words.indexOf("--cwd");
    const folder = option === -1 ? "." : words.splice(option, 2)[1];

    return words.length === 1 && words[0] === "mcp" && folder !== undefined
        ? { cwd: path.resolve(folder) }
        : undefined;
}

if (startedDirectly()) {
    const server = serverOf(process.argv.slice(2));
    if (server === undefined) await runOnce();
    else {
        const environment = packageEnvironment(import.meta.dirname);
        await serve({
            version: environment.version,
            run: (argv) => runCli(argv, environment, server.cwd),
            input: process.stdin,
            output: process.stdout,
        });
    }
}

/**
 * Asks a question with yes or no at the terminal. Only a yes is one: an empty
 * answer and the end of the input are a no.
 *
 * @param {string} question
 * @returns {Promise<boolean>}
 */
export function askAtTerminal(question, input = process.stdin) {
    // Standard output is for the result.
    const terminal = createInterface({ input, output: process.stderr });

    return new Promise((resolve) => {
        terminal.on("SIGINT", () => process.exit(130));
        terminal.on("close", () => resolve(false));
        terminal.question(`${question} (y/N) `, (answer) => {
            resolve(/^y(es)?$/iu.test(answer.trim()));
            terminal.close();
        });
    });
}

/**
 * Runs one command with the arguments of the program and prints its outcome.
 *
 * @returns {Promise<void>}
 */
async function runOnce() {
    const argv = process.argv.slice(2);
    const canAnswer =
        process.stdin.isTTY &&
        process.stderr.isTTY &&
        !argv.includes("--json") &&
        !process.env["CI"];
    const outcome = await runInstalled(
        argv,
        import.meta.dirname,
        canAnswer ? askAtTerminal : undefined,
    );
    // A reader such as `head` may close the pipe before everything is written.
    process.stdout.on("error", (error) => {
        if (/** @type {NodeJS.ErrnoException} */ (error).code !== "EPIPE") {
            throw error;
        }
    });
    process.stdout.write(outcome.output);
    process.exitCode = outcome.code;
}
