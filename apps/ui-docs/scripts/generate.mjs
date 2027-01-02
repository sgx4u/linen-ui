/**
 * Writes what the website shows of the library, from the sources of the
 * library, then runs the command it is given:
 *
 *     node scripts/generate.mjs [--watch] next dev --port 10000
 *
 * `src/components/ui` gets every Component as an app gets it from the command
 * `add`, so a demo imports what a reader would. `src/generated/components.json`
 * gets what the pages say about each: its files, packages and Props.
 * `src/generated/cards` gets the code of each card of the first page, for the
 * page that lists them. With `--watch` all are written again when a source
 * changes.
 */

import { spawn } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    watch,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import {
    buildRegistry,
    repositorySources,
} from "@linen-ui/cli/scripts/build-registry.mjs";
import { describeComponents } from "./api-reference.mjs";
import { writeCards } from "./card-code.mjs";

const app = path.join(import.meta.dirname, "..");
const repository = path.join(app, "..", "..");
const componentsFolder = path.join(app, "src", "components", "ui");
const cardsFolder = path.join(app, "src", "generated", "cards");
const wallFolder = path.join(app, "src", "app", "(landing-page)");

/** Stands for the folder of the Components in the text of the registry. */
const placeholder = "@@linen-components";

/**
 * Writes a file unless it already holds that text, so the dev server does not
 * rebuild what did not change.
 *
 * @param {string} file Absolute path.
 * @param {string} text
 * @returns {void}
 */
function writeChanged(file, text) {
    if (existsSync(file) && readFileSync(file, "utf8") === text) return;

    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
}

/**
 * Removes the files of an earlier run that this one did not write.
 *
 * @param {string} folder Absolute path.
 * @param {ReadonlySet<string>} written Absolute paths to keep.
 * @returns {void}
 */
function removeOthers(folder, written) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) removeOthers(full, written);
        else if (!written.has(full)) rmSync(full);
    }
    if (readdirSync(folder).length === 0) rmSync(folder, { recursive: true });
}

/**
 * Writes the Components and what the pages say about them.
 *
 * @returns {void}
 * @throws {Error} When a source cannot be read as the registry reads it.
 */
function generate() {
    const registry = buildRegistry(repositorySources(repository)).map(
        (entry) => ({
            ...entry,
            typescript: entry.typescript.map((file) => ({
                path: file.path,
                text: file.text.replaceAll(placeholder, "@/components/ui"),
            })),
        }),
    );

    /** @type {Set<string>} */
    const written = new Set();
    for (const { name, typescript } of registry) {
        for (const file of typescript) {
            const full = path.join(componentsFolder, name, file.path);
            writeChanged(full, file.text);
            written.add(full);
        }
    }
    removeOthers(componentsFolder, written);

    writeChanged(
        path.join(app, "src", "generated", "components.json"),
        `${JSON.stringify(describeComponents(registry), null, 4)}\n`,
    );
}

/**
 * Writes the code of the cards, a file for each topic, and the list of them.
 *
 * @returns {void}
 */
function generateCards() {
    const topics = Object.entries(writeCards());
    const list = topics.map(([topic, cards]) => ({
        topic,
        names: Object.keys(cards),
    }));

    writeChanged(path.join(cardsFolder, "list.json"), JSON.stringify(list));
    for (const [topic, cards] of topics)
        writeChanged(
            path.join(cardsFolder, "code", `${topic}.json`),
            JSON.stringify(cards),
        );
}

/**
 * Writes everything again shortly after a source of the library changes. A
 * source that is half edited is reported and waits for the next change.
 *
 * @returns {void}
 */
function watchSources() {
    /** @param {string} folder @param {() => void} write */
    const watchFolder = (folder, write) => {
        /** @type {NodeJS.Timeout | undefined} */
        let timer;
        watch(folder, { recursive: true }, () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                try {
                    write();
                } catch (error) {
                    console.error(error);
                }
            }, 200);
        });
    };
    watchFolder(
        path.join(repository, "packages", "ui-components", "src"),
        generate,
    );
    watchFolder(wallFolder, generateCards);
}

generate();
generateCards();

const [first, ...rest] = process.argv.slice(2);
const isWatching = first === "--watch";
if (isWatching) watchSources();

const command = isWatching ? rest : [first, ...rest];
if (command[0] === "next") {
    const next = path.join(app, "node_modules", "next", "dist", "bin", "next");
    const child = spawn(process.execPath, [next, ...command.slice(1)], {
        cwd: app,
        stdio: "inherit",
    });
    child.on("exit", (code) => process.exit(code ?? 1));
}
