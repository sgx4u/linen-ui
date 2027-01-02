/**
 * Runs the packed command in real apps and builds them. For each fixture it
 * copies the app into a temporary folder, installs its packages and the
 * packed `linen-ui`, runs `init` and `add` for every Component against a
 * registry built from this checkout, runs every other command once, writes a
 * page that uses them, and runs the app's own build. The Vite app has the
 * oldest React and Tailwind CSS that the Components work with.
 *
 *     node packages/ui-cli/scripts/check-apps.mjs [next vite ...]
 *
 * Build `linen-ui` first. It installs from the network, so it is not
 * part of `pnpm check`. It exits with 1 when an app does not build, and
 * keeps the folder that holds the apps.
 */

import { spawn } from "node:child_process";
import {
    cpSync,
    existsSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
    buildRegistry,
    repositorySources,
    withJavaScript,
    writeRegistry,
} from "./build-registry.mjs";

/**
 * One fixture app and what is written into it.
 *
 * @typedef {object} AppType
 * @property {string} name Folder under `fixtures/`.
 * @property {"npm" | "pnpm"} manager
 * @property {string} [folder] The app inside a workspace.
 * @property {string} [shared] The shared package of that workspace.
 * @property {string} page The file that shows the Components.
 * @property {string} components How the page imports a Component.
 * @property {string} catalog How the page imports the generated catalog.
 * @property {string} map How the page imports the generated component map.
 */

const own = {
    components: "@/components/ui",
    catalog: "@/components/ui/catalog",
    map: "@/components/ui/components",
};

/** @type {readonly AppType[]} */
const apps = [
    { name: "next", manager: "pnpm", page: "src/app/page.tsx", ...own },
    { name: "javascript", manager: "npm", page: "src/app/page.jsx", ...own },
    { name: "vite", manager: "npm", page: "src/main.tsx", ...own },
    {
        name: "monorepo",
        manager: "pnpm",
        folder: "apps/web",
        shared: "packages/ui",
        page: "src/app/page.tsx",
        components: "@workspace/ui/components",
        catalog: "@workspace/ui/catalog",
        map: "@workspace/ui/component-map",
    },
];

const fixtures = path.join(import.meta.dirname, "..", "fixtures");
const repositoryRoot = path.join(import.meta.dirname, "..", "..", "..");
const named = process.argv.slice(2);
const unknown = named.filter((name) => !apps.some((app) => app.name === name));
if (unknown.length > 0) {
    throw new Error(
        `No such app: ${unknown.join(", ")}. The apps are ${apps.map(({ name }) => name).join(", ")}.`,
    );
}
const work = mkdtempSync(path.join(tmpdir(), "linen-apps-"));

/**
 * Runs a command line in a folder and gives its output.
 *
 * @param {string} command A shell command line.
 * @param {string} cwd The folder it runs in.
 * @param {string} [input] What it reads from its standard input.
 * @returns {Promise<string>}
 * @throws {Error} With the output, when the command fails.
 */
async function run(command, cwd, input = "") {
    const child = spawn(command, { cwd, shell: true });
    child.stdin.end(input);
    let output = "";
    for (const stream of [child.stdout, child.stderr]) {
        stream.on("data", (chunk) => (output += chunk));
    }
    const code = await new Promise((resolve, reject) => {
        child.on("error", reject);
        child.on("close", resolve);
    });
    if (code !== 0) throw new Error(`${command}\n${output}`);

    return output;
}

/**
 * The page of an app: two Components used directly, and a Page document
 * that a Line script changed, drawn from the generated files.
 *
 * @param {AppType} app Where the page imports from.
 * @returns {string} The source of the page.
 */
function pageText({ components, catalog, map, name }) {
    const page = `import { createPageDocument, applyScript } from "linen-ui";
import { renderPage } from "linen-ui/react";
import { Button } from "${components}/button";
import { Dialog, DialogContent, DialogTrigger } from "${components}/dialog";
import { DialogModule } from "${components}/dialog-module";
import { catalog, definitions } from "${catalog}";
import { components } from "${map}";

const { session, applied, output } = applyScript({
    session: {
        document: createPageDocument({ type: "Container", catalog }),
        catalog,
        components: definitions,
    },
    script: 'add into Container\\n Card title="From a script"\\n  Badge label=New',
});
if (!applied) throw new Error(output);

const { element, unknown } = renderPage({
    document: session.document,
    registry: components,
});
if (unknown.length > 0) throw new Error(unknown.join());

export default function Page() {
    return (
        <main>
            <Button label="Save" />
            <DialogModule title="Delete" triggerLabel="Open" />
            <Dialog>
                <DialogTrigger>Rename</DialogTrigger>
                <DialogContent aria-label="Rename">New name</DialogContent>
            </Dialog>
            {element}
        </main>
    );
}
`;

    return name === "vite"
        ? `import "./index.css";
import { createRoot } from "react-dom/client";
${page.replace("export default function Page", "function Page")}
createRoot(document.querySelector("#root")!).render(<Page />);
`
        : page;
}

/**
 * Each command that the setup does not use, with words of its answer.
 *
 * @type {readonly (readonly [string, string])[]}
 */
const commands = [
    ["theme ocean", "ocean"],
    ["list", "qr-code"],
    ["diff", "button: current"],
    ["update", "Everything is current"],
    ["remove qr-code", "Removed qr-code"],
    ["add qr-code", "qr-code"],
    ["search dialog", "dialog"],
    ["docs button", "Button"],
    ["doctor", "Nothing is wrong"],
];

/**
 * Runs the commands on an app that has every Component, and asks the server
 * for AI tools for its tools.
 *
 * @param {string} cli The command line that starts the command.
 * @param {string} folder The app.
 * @returns {Promise<void>}
 * @throws {Error} When one fails or does not say what it should.
 */
async function checkCommands(cli, folder) {
    for (const [command, words] of commands) {
        const output = await run(`${cli} ${command}`, folder);
        if (!output.includes(words)) throw new Error(`${command}\n${output}`);
    }

    const request = { jsonrpc: "2.0", id: 1, method: "tools/list" };
    const tools = await run(
        `${cli} mcp`,
        folder,
        `${JSON.stringify(request)}\n`,
    );
    if (!tools.includes("component_docs")) throw new Error(`mcp\n${tools}`);
}

/**
 * Creates, sets up and builds one app.
 *
 * @param {AppType} app The fixture to check.
 * @param {{ tarball: string, registry: string, names: readonly string[] }} built The packed library, the address of the test registry and every Component name.
 * @returns {Promise<void>}
 * @throws {Error} When a step fails.
 */
async function checkApp(app, { tarball, registry, names }) {
    const root = path.join(work, app.name);
    cpSync(path.join(fixtures, app.name), root, { recursive: true });
    // The lockfiles of the fixtures are empty: they only name a manager.
    for (const file of readdirSync(root)) {
        if (/lock/.test(file)) rmSync(path.join(root, file));
    }

    const folder = path.join(root, app.folder ?? ".");
    const shared = app.shared && path.join(root, app.shared);
    const cli = `node "${path.join(folder, "node_modules/linen-ui/dist/cli/cli.mjs")}"`;
    // Two npm installs that share one cache can lock each other's files on
    // Windows, so each app has a cache of its own.
    const add =
        app.manager === "pnpm"
            ? "pnpm add --no-frozen-lockfile"
            : `npm install --cache "${path.join(work, `npm-${app.name}`)}"`;

    if (shared) await run(`${add} "${tarball}"`, shared);
    await run(`${add} "${tarball}"`, folder);

    if (shared) await run(`${cli} init --package`, shared);
    await run(
        `${cli} init${shared ? ` --shared ${path.relative(folder, shared).replaceAll("\\", "/")}` : ""}`,
        folder,
    );
    for (const place of shared ? [shared, folder] : [folder]) {
        const file = path.join(place, "linen.config.json");
        const config = JSON.parse(readFileSync(file, "utf8"));
        writeFileSync(file, JSON.stringify({ ...config, registry }));
    }

    await run(`${cli} add dialog`, folder);
    const extension = app.name === "javascript" ? "jsx" : "tsx";
    const dialog = `src/components/ui/dialog/dialog.${extension}`;
    if (!existsSync(path.join(shared || folder, dialog))) {
        throw new Error(`add dialog did not write ${dialog}`);
    }
    await run(`${cli} add ${names.join(" ")}`, folder);
    await checkCommands(cli, folder);

    writeFileSync(path.join(folder, app.page), pageText(app));
    await run(`${app.manager} run build`, folder);
}

const sources = repositorySources(repositoryRoot);
const registry = await withJavaScript(buildRegistry(sources));
writeRegistry(registry, path.join(work, "registry", sources.version));
await run(
    `pnpm pack --pack-destination "${work}"`,
    path.join(repositoryRoot, "packages", "linen-ui"),
);
const built = {
    tarball: path.join(work, `linen-ui-${sources.version}.tgz`),
    registry: pathToFileURL(path.join(work, "registry")).href,
    names: registry.map(({ name }) => name),
};

const chosen = apps.filter(
    ({ name }) => named.length === 0 || named.includes(name),
);
await Promise.all(
    chosen.map(async (app) => {
        try {
            await checkApp(app, built);
            console.log(`${app.name}: builds with every Component`);
        } catch (error) {
            console.error(
                `${app.name}: failed\n${/** @type {Error} */ (error).message}`,
            );
            process.exitCode = 1;
        }
    }),
);
if (process.exitCode === 1) console.error(`The apps are in ${work}`);
else rmSync(work, { recursive: true, force: true });
