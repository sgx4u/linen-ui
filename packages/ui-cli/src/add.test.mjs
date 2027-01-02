import assert from "node:assert/strict";
import fs, {
    existsSync,
    mkdirSync,
    readdirSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { add } from "./add.mjs";
import { doctor, remove } from "./commands.mjs";
import { installedVersion } from "./project.mjs";
import {
    isRegistryComponent,
    isRegistryIndex,
    openRegistry,
} from "./registry.mjs";
import { filesOnDisk, hashFiles } from "./status.mjs";
import {
    appWithRegistry,
    editManifest,
    fakeRunner,
    fixtureApp,
    installLibrary,
    read,
    registryComponent,
    testEnvironment,
    runCliWithoutNote as runCli,
} from "./testing.mjs";

const button = registryComponent("button", {
    packages: { "lucide-react": "0.5.1" },
});
const dialog = registryComponent("dialog", {
    needs: ["button"],
    typescript: [
        {
            path: "dialog.tsx",
            text: 'import { button } from "@@linen-components/button";\nexport const dialog = button;\n',
        },
        {
            path: "dialog-definition.ts",
            text: 'export const dialogDefinition = { name: "dialog" };\n',
        },
        { path: "index.ts", text: 'export * from "./dialog";\n' },
    ],
});
const card = registryComponent("card");
const components = [button, card, dialog];

const alpha = registryComponent("alpha");
const beta = registryComponent("beta");

/**
 * The path of the version 1.2.3 folder of the app's test registry.
 *
 * @param {string} root The app.
 * @returns {string}
 */
function registryFolder(root) {
    return path.join(
        fileURLToPath(JSON.parse(read(root, "linen.config.json")).registry),
        "1.2.3",
    );
}

test("add copies a Component's folder and records its version and hash", async () => {
    const root = appWithRegistry(components);
    const result = await add({
        root,
        names: ["card"],
        flags: {},
        environment: {},
    });

    assert.deepEqual(result, {
        ok: true,
        command: "add",
        dryRun: false,
        added: ["card"],
        skipped: [],
        installed: [],
        files: [
            "src/components/ui/card/card.tsx",
            "src/components/ui/card/card-definition.ts",
            "src/components/ui/card/index.ts",
            "src/components/ui/catalog.ts",
            "src/components/ui/components.ts",
        ],
    });
    assert.equal(
        read(root, "src/components/ui/card/card.tsx"),
        "export function card() {\n    return null;\n}\n",
    );

    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.deepEqual(Object.keys(installed), ["card"]);
    assert.equal(installed.card.version, "1.2.3");
    assert.deepEqual(installed.card.nodes, [
        {
            type: "Card",
            definition: "cardDefinition",
            definitionFile: "card-definition",
        },
    ]);
    assert.equal(
        installed.card.hash,
        hashFiles(filesOnDisk(path.join(root, "src/components/ui/card"))),
    );
});

test("add also copies what a Component needs, once, and installs its packages", async () => {
    const root = appWithRegistry(components);
    const runner = fakeRunner();
    const result = await add({
        root,
        names: ["dialog", "button"],
        flags: {},
        environment: { run: runner.run },
    });

    assert.equal(result.ok, true);
    // What is needed is written before what needs it.
    assert.deepEqual(result.added, ["button", "dialog"]);
    assert.deepEqual(result.installed, ["lucide-react@0.5.1"]);
    assert.deepEqual(runner.calls, [
        {
            file: "pnpm",
            args: ["add", "--save-exact", "lucide-react@0.5.1"],
            cwd: root,
        },
    ]);
    // The placeholder became the app's alias.
    assert.equal(
        read(root, "src/components/ui/dialog/dialog.tsx"),
        'import { button } from "@/components/ui/button";\nexport const dialog = button;\n',
    );

    const again = await add({
        root,
        names: ["dialog"],
        flags: { overwrite: true },
        environment: { run: runner.run },
    });
    // Button is only needed, so it is not copied again, and nothing installs.
    assert.deepEqual(again.added, ["dialog"]);
    assert.deepEqual(again.installed, []);
    assert.equal(runner.calls.length, 1);
});

test("a package the app already lists is not installed again", async () => {
    const root = appWithRegistry(components);
    editManifest(root, (manifest) => {
        manifest.devDependencies["lucide-react"] = "^0.4.0";
    });
    const runner = fakeRunner();
    const result = await add({
        root,
        names: ["button"],
        flags: {},
        environment: { run: runner.run },
    });

    assert.deepEqual(result.installed, []);
    assert.deepEqual(runner.calls, []);
});

test("an existing folder is left alone without --overwrite, and replaced with it", async () => {
    const root = appWithRegistry(components);
    await add({ root, names: ["card"], flags: {}, environment: {} });
    const file = path.join(root, "src/components/ui/card/card.tsx");
    writeFileSync(file, "// mine\n");
    writeFileSync(path.join(root, "src/components/ui/card/extra.ts"), "");

    const kept = await add({
        root,
        names: ["card"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(kept.added, []);
    assert.deepEqual(kept.skipped, ["card"]);
    assert.equal(read(root, "src/components/ui/card/card.tsx"), "// mine\n");

    const replaced = await add({
        root,
        names: ["card"],
        flags: { overwrite: true },
        environment: {},
    });
    assert.deepEqual(replaced.added, ["card"]);
    assert.deepEqual(replaced.skipped, []);
    assert.match(
        read(root, "src/components/ui/card/card.tsx"),
        /export function card/,
    );
    // The folder is replaced whole, so a file of the old copy is gone.
    assert.equal(
        existsSync(path.join(root, "src/components/ui/card/extra.ts")),
        false,
    );
});

test("--dry-run shows the plan and changes nothing", async () => {
    const root = appWithRegistry(components);
    const before = read(root, "linen.config.json");
    const runner = fakeRunner();
    const plan = await add({
        root,
        names: ["dialog"],
        flags: { dryRun: true },
        environment: { run: runner.run },
    });

    assert.equal(plan.dryRun, true);
    assert.deepEqual(plan.added, ["button", "dialog"]);
    assert.deepEqual(plan.installed, ["lucide-react@0.5.1"]);
    assert.equal(plan.files.length, 6);
    assert.deepEqual(runner.calls, []);
    assert.equal(existsSync(path.join(root, "src/components")), false);
    assert.equal(read(root, "linen.config.json"), before);
});

test("each thing that can go wrong is one clear sentence, and nothing is written", async () => {
    const root = appWithRegistry(components);
    /** Runs `add` and returns the problems it stopped with. */
    const problems = async (/** @type {Parameters<typeof add>[0]} */ input) =>
        /** @type {{ problems: string[] }} */ (await add(input)).problems;

    assert.deepEqual(
        await problems({ root, names: [], flags: {}, environment: {} }),
        ['add needs the name of a Component, as in "add button".'],
    );
    assert.deepEqual(
        await problems({
            root,
            names: ["nope", "card", "zip"],
            flags: {},
            environment: {},
        }),
        [
            '"nope" is not a Component of version 1.2.3. Run "search nope" to find one.',
            '"zip" is not a Component of version 1.2.3. Run "search zip" to find one.',
        ],
    );
    assert.equal(existsSync(path.join(root, "src/components")), false);

    installLibrary(root, "9.9.9");
    assert.deepEqual(
        await problems({ root, names: ["card"], flags: {}, environment: {} }),
        [
            'The registry has no files for version 9.9.9 of linen-ui. Install a released version, or check "registry" in linen.config.json.',
        ],
    );

    rmSync(path.join(root, "node_modules"), { recursive: true });
    assert.match(
        (
            await problems({
                root,
                names: ["card"],
                flags: {},
                environment: {},
            })
        )[0],
        /linen-ui is not installed in .*\. Run "npx linen-ui init" there, or install your packages, first\./,
    );

    const bare = fixtureApp("next");
    assert.deepEqual(
        await problems({
            root: bare,
            names: ["card"],
            flags: {},
            environment: {},
        }),
        ['No linen.config.json was found. Run "npx linen-ui init" first.'],
    );
});

test("an install that fails stops add before any file is written", async () => {
    const root = appWithRegistry(components);
    const result = await add({
        root,
        names: ["button"],
        flags: {},
        environment: { run: fakeRunner(1).run },
    });

    assert.equal(result.ok, false);
    assert.equal(existsSync(path.join(root, "src/components")), false);
    assert.deepEqual(JSON.parse(read(root, "linen.config.json")).installed, {});
});

test("a registry over the network: unreachable, an error, a missing version, a bad file", async () => {
    const root = appWithRegistry(components);
    const stored = JSON.parse(read(root, "linen.config.json"));
    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({ ...stored, registry: "https://registry.test/" }),
    );
    /**
     * Runs `add` with `fetcher` and returns the first problem it stopped with.
     *
     * @param {import("./registry.mjs").FetcherType} fetcher
     * @returns {Promise<string>}
     */
    const problem = async (fetcher) =>
        /** @type {{ problems: string[] }} */ (
            await add({
                root,
                names: ["card"],
                flags: {},
                environment: { fetcher },
            })
        ).problems[0];
    /**
     * A response of the registry.
     *
     * @param {number} status
     * @param {string} [body]
     * @returns {Response}
     */
    const answer = (status, body) => new Response(body, { status });

    assert.equal(
        await problem(async () => {
            throw new Error("offline");
        }),
        "The registry could not be reached at https://registry.test/1.2.3/index.json. Check your connection and run the command again.",
    );
    assert.equal(
        await problem(async () => answer(500)),
        "The registry answered 500 for https://registry.test/1.2.3/index.json.",
    );
    assert.equal(
        await problem(async () => answer(404)),
        'The registry has no files for version 1.2.3 of linen-ui. Install a released version, or check "registry" in linen.config.json.',
    );
    assert.equal(
        await problem(async () => answer(200, "<html>")),
        "The registry index for version 1.2.3 is not valid.",
    );

    const index = JSON.stringify({
        version: "1.2.3",
        components: [{ name: "card", helper: false, needs: [] }],
    });
    assert.equal(
        await problem(async (url) =>
            url.endsWith("index.json") ? answer(200, index) : answer(404),
        ),
        'The registry file of "card" for version 1.2.3 is missing or not valid.',
    );

    /** @type {string[]} */
    const asked = [];
    const result = await add({
        root,
        names: ["card"],
        flags: {},
        environment: {
            fetcher: async (url) => {
                asked.push(url);

                return url.endsWith("index.json")
                    ? answer(200, index)
                    : answer(200, JSON.stringify(card));
            },
        },
    });
    assert.equal(result.ok, true);
    assert.deepEqual(asked, [
        "https://registry.test/1.2.3/index.json",
        "https://registry.test/1.2.3/card.json",
    ]);
});

test("a registry file can never write outside its Component's folder", async () => {
    for (const badPath of [
        "../escape.ts",
        "sub/file.ts",
        "..",
        "/abs.ts",
        "C:evil.ts",
        "",
    ]) {
        const evil = registryComponent("card", {
            typescript: [{ path: badPath, text: "x" }],
        });
        const root = appWithRegistry([evil]);
        const result = await add({
            root,
            names: ["card"],
            flags: {},
            environment: {},
        });

        assert.deepEqual(
            /** @type {{ problems: string[] }} */ (result).problems,
            [
                'The registry file of "card" for version 1.2.3 is missing or not valid.',
            ],
        );
        assert.equal(existsSync(path.join(root, "src/components")), false);
        assert.equal(existsSync(path.join(root, "src/escape.ts")), false);
    }
});

test("a registry entry is checked field by field", () => {
    assert.equal(isRegistryComponent(card, "card", "1.2.3"), true);
    assert.equal(isRegistryComponent(card, "other", "1.2.3"), false);
    for (const broken of [
        null,
        { ...card, version: 1 },
        { ...card, nodes: "Card" },
        ...[
            { type: "card" },
            { type: "Card; evil()" },
            { definition: "Card Definition" },
            { definitionFile: "../x" },
        ].map((change) => ({
            ...card,
            nodes: [{ ...card.nodes[0], ...change }],
        })),
        { ...card, helper: "no" },
        { ...card, needs: ["Bad Name"] },
        { ...card, needs: "button" },
        { ...card, packages: [] },
        { ...card, packages: { react: 19 } },
        { ...card, typescript: [] },
        { ...card, typescript: "x" },
        { ...card, typescript: [{ path: "a.ts" }] },
        { ...card, typescript: [null] },
    ]) {
        assert.equal(isRegistryComponent(broken, "card", "1.2.3"), false);
    }

    assert.equal(isRegistryIndex({ version: "1.0.0", components: [] }), true);
    for (const broken of [
        null,
        { version: 1, components: [] },
        { version: "1.0.0", components: {} },
        { version: "1.0.0", components: [null] },
        {
            version: "1.0.0",
            components: [{ name: 1, helper: false, needs: [] }],
        },
        {
            version: "1.0.0",
            components: [{ name: "../x", helper: false, needs: [] }],
        },
        { version: "1.0.0", components: [{ name: "x", helper: 0, needs: [] }] },
        {
            version: "1.0.0",
            components: [{ name: "x", helper: false, needs: [1] }],
        },
    ]) {
        assert.equal(isRegistryIndex(broken), false);
    }
});

test("a package name from the registry that is not plain is refused before anything runs", async () => {
    const evil = registryComponent("card", {
        packages: { "react & calc": "1.0.0" },
    });
    const root = appWithRegistry([evil]);
    const runner = fakeRunner();
    const result = await add({
        root,
        names: ["card"],
        flags: {},
        environment: { run: runner.run },
    });

    assert.equal(result.ok, false);
    assert.deepEqual(runner.calls, []);
    assert.equal(existsSync(path.join(root, "src/components")), false);
});

test("Components that need each other are each copied once", async () => {
    const one = registryComponent("one", { needs: ["two"] });
    const two = registryComponent("two", { needs: ["one"] });
    const root = appWithRegistry([one, two]);
    const result = await add({
        root,
        names: ["one"],
        flags: {},
        environment: {},
    });

    assert.deepEqual(/** @type {{ added: string[] }} */ (result).added, [
        "two",
        "one",
    ]);
});

test("the installed version is found in the app or in a folder above it", () => {
    const root = fixtureApp("next");
    assert.equal(installedVersion(root), undefined);

    installLibrary(root, "4.5.6");
    const app = path.join(root, "apps", "web");
    mkdirSync(app, { recursive: true });
    assert.equal(installedVersion(app), "4.5.6");
});

test("the hash ignores file order and line endings, and sees an edit", () => {
    const files = [
        { path: "b.ts", text: "one\ntwo\n" },
        { path: "a.ts", text: "x" },
    ];

    assert.equal(
        hashFiles(files),
        hashFiles([
            { path: "a.ts", text: "x" },
            { path: "b.ts", text: "one\r\ntwo\r\n" },
        ]),
    );
    assert.notEqual(
        hashFiles(files),
        hashFiles([files[0], { path: "a.ts", text: "y" }]),
    );
    assert.notEqual(hashFiles(files), hashFiles([files[0]]));
});

test("the address of a registry may end with a slash, and a file registry reads from disk", async () => {
    const root = appWithRegistry(components);
    const { registry } = JSON.parse(read(root, "linen.config.json"));
    const opened = openRegistry({ address: `${registry}//`, version: "1.2.3" });

    assert.deepEqual(
        (await opened.index()).map((entry) => entry.name),
        ["button", "card", "dialog"],
    );
    assert.equal((await opened.component("card")).name, "card");
    await assert.rejects(
        opened.component("missing"),
        /"missing" for version 1\.2\.3 is missing/,
    );
});

test("add on the command line: text, JSON, and a failure", async () => {
    const root = appWithRegistry(components);
    const environment = testEnvironment(fakeRunner().run);

    const plan = await runCli(
        ["add", "dialog", "--dry-run"],
        environment,
        root,
    );
    assert.equal(
        plan.output,
        "Would install lucide-react@0.5.1\nWould add button\nWould add dialog\n",
    );

    const first = await runCli(["add", "dialog"], environment, root);
    assert.equal(first.code, 0);
    assert.equal(
        first.output,
        "Installed lucide-react@0.5.1\nAdded button\nAdded dialog\n",
    );

    const second = await runCli(
        ["add", "dialog", "card", "--json"],
        environment,
        root,
    );
    const result = JSON.parse(second.output);
    assert.equal(second.output.trim().split("\n").length, 1);
    assert.deepEqual(result.added, ["card"]);
    assert.deepEqual(result.skipped, ["dialog"]);

    const kept = await runCli(["add", "card"], environment, root);
    assert.equal(
        kept.output,
        "Kept card: it is already there. Use --overwrite to replace it.\n",
    );

    const replaced = await runCli(
        ["add", "card", "--overwrite", "--json"],
        environment,
        root,
    );
    assert.deepEqual(JSON.parse(replaced.output).added, ["card"]);

    const failed = await runCli(["add", "nope", "--json"], environment, root);
    assert.equal(failed.code, 1);
    const { notes, ...refusal } = JSON.parse(failed.output);
    assert.deepEqual(refusal, {
        ok: false,
        problems: [
            '"nope" is not a Component of version 1.2.3. Run "search nope" to find one.',
        ],
    });
    assert.equal(notes.length, 1);
    assert.equal((await runCli(["add"], environment, root)).code, 1);
});

test("a project without TypeScript gets the files with the types removed, and generated .js files", async () => {
    const typed = registryComponent("card", {
        javascript: [
            {
                path: "card.jsx",
                text: 'import { button } from "@@linen-components/button";\nexport const card = button;\n',
            },
            {
                path: "card-definition.js",
                text: 'export const cardDefinition = { name: "card" };\n',
            },
            { path: "index.js", text: 'export * from "./card";\n' },
        ],
    });
    const root = appWithRegistry([typed, registryComponent("button")]);
    const stored = JSON.parse(read(root, "linen.config.json"));
    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({ ...stored, typescript: false }),
    );

    const result = await add({
        root,
        names: ["card"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(result.files, [
        "src/components/ui/card/card.jsx",
        "src/components/ui/card/card-definition.js",
        "src/components/ui/card/index.js",
        "src/components/ui/catalog.js",
        "src/components/ui/components.js",
    ]);
    assert.equal(
        read(root, "src/components/ui/card/card.jsx"),
        'import { button } from "@/components/ui/button";\nexport const card = button;\n',
    );
    assert.equal(
        existsSync(path.join(root, "src/components/ui/card/card.tsx")),
        false,
    );

    const catalog = read(root, "src/components/ui/catalog.js");
    assert.ok(
        !catalog.includes("import type") &&
            !catalog.includes(": PageCatalogType"),
    );
    assert.match(catalog, /export const catalog = pageCatalog\(definitions\);/);
    const map = read(root, "src/components/ui/components.js");
    assert.ok(
        !map.includes("PageRegistryType") && !map.includes("as ComponentType"),
    );
    assert.match(map, /function view\(component\) \{/);

    // A Component the registry has only with types is refused by name.
    const untyped = await add({
        root,
        names: ["button"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(untyped.problems, [
        'The registry has no JavaScript form of "button" for version 1.2.3.',
    ]);

    // A TypeScript project never receives the type-free form.
    const other = appWithRegistry([typed]);
    await add({ root: other, names: ["card"], flags: {}, environment: {} });
    assert.equal(
        existsSync(path.join(other, "src/components/ui/card/card.jsx")),
        false,
    );
    assert.equal(
        existsSync(path.join(other, "src/components/ui/card/card.tsx")),
        true,
    );
});

test("add changes nothing it cannot finish: each Component is swapped in whole, and the record holds what succeeded", async () => {
    const tooLong = `${"a".repeat(300)}.ts`;
    const bad = registryComponent("alpha", {
        needs: ["beta"],
        typescript: [
            { path: "alpha.tsx", text: "export const alpha = 1;\n" },
            {
                path: "alpha-definition.ts",
                text: 'export const alphaDefinition = { name: "alpha" };\n',
            },
            { path: tooLong, text: "x\n" },
        ],
    });
    const root = appWithRegistry([bad, beta]);

    const result = await add({
        root,
        names: ["alpha"],
        flags: {},
        environment: {},
    });
    assert.equal(result.ok, false);
    const problems = /** @type {{ problems: string[] }} */ (result).problems;
    assert.match(
        problems[0] ?? "",
        /^A file or folder could not be read or changed \(/,
    );
    assert.equal(problems[1], "Copied before it stopped: beta.");

    const base = path.join(root, "src/components/ui");
    assert.deepEqual(readdirSync(base).sort(), [
        "beta",
        "catalog.ts",
        "components.ts",
    ]);
    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.deepEqual(Object.keys(installed), ["beta"]);
});

test("add --overwrite keeps the old Component when the new one cannot be written", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const recorded = read(root, "linen.config.json");

    writeFileSync(
        path.join(registryFolder(root), "alpha.json"),
        JSON.stringify({
            ...alpha,
            typescript: [
                { path: "alpha.tsx", text: "export const alpha = 2;\n" },
                {
                    path: "alpha-definition.ts",
                    text: 'export const alphaDefinition = { name: "alpha" };\n',
                },
                { path: `${"a".repeat(300)}.ts`, text: "x\n" },
            ],
        }),
    );

    const result = await add({
        root,
        names: ["alpha"],
        flags: { overwrite: true },
        environment: {},
    });
    assert.equal(result.ok, false);
    assert.equal(
        read(root, "src/components/ui/alpha/alpha.tsx"),
        "export function alpha() {\n    return null;\n}\n",
    );
    assert.deepEqual(readdirSync(path.join(root, "src/components/ui")).sort(), [
        "alpha",
        "catalog.ts",
        "components.ts",
    ]);
    assert.equal(read(root, "linen.config.json"), recorded);
});

test("add --overwrite records the new Component when the old folder cannot be deleted", async (context) => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    writeFileSync(
        path.join(registryFolder(root), "alpha.json"),
        JSON.stringify({
            ...alpha,
            typescript: alpha.typescript.map((file) =>
                file.path === "alpha.tsx"
                    ? { ...file, text: "export const alpha = 2;\n" }
                    : file,
            ),
        }),
    );

    const base = path.join(root, "src/components/ui");
    const { rmSync: original } = fs;
    context.mock.method(
        fs,
        "rmSync",
        (/** @type {string} */ target, /** @type {object} */ options) => {
            // The old folder is there only after the swap.
            if (target.startsWith(`${path.join(base, ".alpha.")}`)) {
                if (existsSync(target)) {
                    throw Object.assign(new Error("busy"), { code: "EBUSY" });
                }
            }
            original(target, options);
        },
    );
    syncBuiltinESMExports();
    let result;
    try {
        result = await add({
            root,
            names: ["alpha"],
            flags: { overwrite: true },
            environment: {},
        });
    } finally {
        context.mock.restoreAll();
        syncBuiltinESMExports();
    }

    assert.ok(result.ok);
    assert.deepEqual(result.added, ["alpha"]);
    assert.equal(
        read(root, "src/components/ui/alpha/alpha.tsx"),
        "export const alpha = 2;\n",
    );
    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.equal(
        installed.alpha.hash,
        hashFiles(filesOnDisk(path.join(base, "alpha"))),
    );

    // What is left of the old one is not in the way of the next add.
    rmSync(path.join(base, "alpha"), { recursive: true });
    const again = await add({
        root,
        names: ["alpha"],
        flags: {},
        environment: {},
    });
    assert.ok(again.ok);
    assert.deepEqual(again.added, ["alpha"]);
});

test("add refuses two Components that export one Node type or Definition", async () => {
    const twin = registryComponent("twin", {
        nodes: [
            {
                type: "Alpha",
                definition: "twinDefinition",
                definitionFile: "twin-definition",
            },
        ],
    });
    const root = appWithRegistry([alpha, twin]);

    const result = await add({
        root,
        names: ["alpha", "twin"],
        flags: {},
        environment: {},
    });
    assert.equal(result.ok, false);
    assert.match(
        /** @type {{ problems: string[] }} */ (result).problems[0] ?? "",
        /"alpha" and "twin" both have the Node type Alpha/,
    );
    assert.equal(existsSync(path.join(root, "src/components/ui")), false);

    const same = registryComponent("same", {
        nodes: [
            {
                type: "Same",
                definition: "alphaDefinition",
                definitionFile: "same-definition",
            },
        ],
    });
    const other = appWithRegistry([alpha, same]);
    await add({ root: other, names: ["alpha"], flags: {}, environment: {} });
    const again = await add({
        root: other,
        names: ["same"],
        flags: {},
        environment: {},
    });
    assert.match(
        /** @type {{ problems: string[] }} */ (again).problems[0] ?? "",
        /both have the Definition alphaDefinition/,
    );
});

test("a swap that fails puts the old Component back, and leftovers of a stopped run are cleared", async (context) => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const base = path.join(root, "src/components/ui");
    const mine = path.join(base, "alpha/mine.ts");
    writeFileSync(mine, "// mine\n");
    for (const leftover of [".alpha.linen-new", ".alpha.linen-old"]) {
        mkdirSync(path.join(base, leftover));
        writeFileSync(path.join(base, leftover, "stale.ts"), "");
    }
    const again = () =>
        add({
            root,
            names: ["alpha"],
            flags: { overwrite: true },
            environment: {},
        });

    const { renameSync: original } = fs;
    context.mock.method(
        fs,
        "renameSync",
        (/** @type {string} */ from, /** @type {string} */ to) => {
            if (from.endsWith("-new")) {
                throw Object.assign(new Error("busy"), { code: "EBUSY" });
            }
            original(from, to);
        },
    );
    syncBuiltinESMExports();
    try {
        assert.equal((await again()).ok, false);
    } finally {
        context.mock.restoreAll();
        syncBuiltinESMExports();
    }
    const names = ["alpha", "catalog.ts", "components.ts"];
    assert.equal(read(base, "alpha/mine.ts"), "// mine\n");
    assert.deepEqual(readdirSync(base).sort(), names);

    assert.equal((await again()).ok, true);
    assert.deepEqual(readdirSync(base).sort(), names);
    assert.deepEqual(
        readdirSync(path.join(base, "alpha")).sort(),
        alpha.typescript.map((file) => file.path).sort(),
    );
});

test("add stops for a file of the user where a generated file goes, also in a dry run", async () => {
    const root = appWithRegistry([alpha]);
    const base = path.join(root, "src/components/ui");
    mkdirSync(base, { recursive: true });
    writeFileSync(path.join(base, "catalog.ts"), "// mine\n");

    for (const flags of [{}, { dryRun: true }, { overwrite: true }]) {
        const result = await add({
            root,
            names: ["alpha"],
            flags,
            environment: {},
        });
        assert.ok(!result.ok);
        assert.deepEqual(result.problems, [
            "src/components/ui/catalog.ts is a file of yours, and the command writes a file of that name. Move or rename it, then run the command again.",
        ]);
    }
    assert.deepEqual(readdirSync(base), ["catalog.ts"]);
    assert.equal(read(base, "catalog.ts"), "// mine\n");
});

test("add stops for a file that would hide a Component, and doctor names one", async () => {
    const user = registryComponent("user", { needs: ["alpha"] });
    const root = appWithRegistry([alpha, user]);
    const base = path.join(root, "src/components/ui");
    mkdirSync(base, { recursive: true });
    writeFileSync(path.join(base, "alpha.tsx"), "// mine\n");
    const run = () =>
        add({ root, names: ["user"], flags: {}, environment: {} });

    const stopped = await run();
    assert.ok(!stopped.ok);
    assert.match(
        stopped.problems[0],
        /^src\/components\/ui\/alpha\.tsx would hide the folder of alpha:/,
    );
    assert.deepEqual(readdirSync(base), ["alpha.tsx"]);

    rmSync(path.join(base, "alpha.tsx"));
    assert.equal((await run()).ok, true);
    assert.equal(doctor({ root }).ok, true);
    // The last Component leaves files of the command's own behind.
    remove({ root, names: ["user", "alpha"], flags: {} });
    assert.equal((await run()).ok, true);

    writeFileSync(path.join(base, "alpha.js"), "");
    const checked = doctor({ root });
    assert.ok(!checked.ok);
    assert.match(checked.problems[0], /alpha\.js hides the folder of alpha/);
});

test("a package the app has in an older version is named, and left as it is", async () => {
    const icon = registryComponent("icon", {
        packages: { "some-icons": "0.10.0" },
    });
    for (const [version, noted] of /** @type {const} */ ([
        ["0.9.0", true],
        ["0.10.0", false],
        ["1.0.0", false],
        [undefined, false],
    ])) {
        const root = appWithRegistry([icon]);
        editManifest(root, (manifest) => {
            manifest.dependencies["some-icons"] = "*";
        });
        if (version !== undefined) {
            const folder = path.join(root, "node_modules/some-icons");
            mkdirSync(folder);
            writeFileSync(
                path.join(folder, "package.json"),
                JSON.stringify({ version }),
            );
        }
        const runner = fakeRunner();
        const { code, output } = await runCli(
            ["add", "icon"],
            testEnvironment(runner.run),
            root,
        );

        assert.equal(code, 0);
        assert.equal(
            output,
            noted
                ? "Added icon\nNote: some-icons 0.9.0 is installed, and the Components were made with 0.10.0. If your build misses something of some-icons, update it.\n"
                : "Added icon\n",
        );
        assert.deepEqual(runner.calls, []);
    }
});
