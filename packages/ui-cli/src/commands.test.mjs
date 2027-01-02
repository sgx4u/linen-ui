import assert from "node:assert/strict";
import fs, {
    existsSync,
    mkdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import path from "node:path";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { add } from "./add.mjs";
import { diff, doctor, list, remove, update } from "./commands.mjs";
import { init } from "./init.mjs";
import { foreignEntries, isSystemFile, statusOf } from "./status.mjs";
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

const button = registryComponent("button");
const dialog = registryComponent("dialog", { needs: ["button"] });
const card = registryComponent("card");
const portal = registryComponent("portal", { helper: true });

/**
 * Adds a version to the app's registry, and installs that version.
 *
 * @param {string} root
 * @param {string} version
 * @param {readonly import("./registry.mjs").RegistryComponentType[]} components
 * @returns {void}
 */
function release(root, version, components) {
    const { registry } = JSON.parse(read(root, "linen.config.json"));
    const folder = path.join(fileURLToPath(registry), version);
    mkdirSync(folder, { recursive: true });
    writeFileSync(
        path.join(folder, "index.json"),
        JSON.stringify({
            version,
            components: components.map(({ name, helper, needs }) => ({
                name,
                helper,
                needs,
            })),
        }),
    );
    for (const component of components) {
        writeFileSync(
            path.join(folder, `${component.name}.json`),
            JSON.stringify({ ...component, version }),
        );
    }
    installLibrary(root, version);
}

/**
 * The same Component with other text in its first file.
 *
 * @param {import("./registry.mjs").RegistryComponentType} component
 * @param {string} text
 * @param {Partial<import("./registry.mjs").RegistryComponentType>} [extra]
 * @returns {import("./registry.mjs").RegistryComponentType}
 */
function changed(component, text, extra = {}) {
    return {
        ...component,
        typescript: [
            { path: component.typescript[0].path, text },
            ...component.typescript.slice(1),
        ],
        ...extra,
    };
}

/**
 * A `next` app with the test registry, after `add` of `names`.
 *
 * @param {string[]} names
 */
async function appWith(/** @type {string[]} */ names) {
    const root = appWithRegistry([button, card, dialog, portal]);
    await add({ root, names, flags: {}, environment: {} });

    return root;
}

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

/**
 * Runs the command in `root`, with a package manager stand-in that
 * succeeds.
 *
 * @param {string} root
 * @param {string[]} argv
 */
function run(root, argv) {
    return runCli(argv, testEnvironment(fakeRunner().run), root);
}

test("a copied Component is current, behind, edited, both, missing or gone", async () => {
    const root = await appWith(["dialog", "card", "portal"]);
    /** The state `diff` gives each copied Component, by name. */
    const states = async () =>
        Object.fromEntries(
            /** @type {{ components: { name: string, state: string }[] }} */ (
                await diff({ root, names: [], environment: {} })
            ).components.map(({ name, state }) => [name, state]),
        );

    assert.deepEqual(await states(), {
        button: "current",
        card: "current",
        dialog: "current",
        portal: "current",
    });

    writeFileSync(
        path.join(root, "src/components/ui/card/card.tsx"),
        "// mine\n",
    );
    rmSync(path.join(root, "src/components/ui/portal"), { recursive: true });
    release(root, "1.3.0", [
        changed(button, "export const button = 2;\n"),
        changed(card, "export const card = 2;\n"),
        dialog,
        portal,
    ]);

    assert.deepEqual(await states(), {
        button: "behind",
        card: "edited-behind",
        dialog: "current",
        portal: "missing",
    });

    release(root, "1.4.0", [button, card]);
    assert.deepEqual(await states(), {
        button: "current",
        card: "edited",
        dialog: "gone",
        portal: "gone",
    });
});

test("diff shows what the registry would change, file by file", async () => {
    const root = await appWith(["button"]);
    release(root, "1.3.0", [
        changed(button, "export function button() {\n    return 1;\n}\n", {
            typescript: [
                {
                    path: "button.tsx",
                    text: "export function button() {\n    return 1;\n}\n",
                },
                {
                    path: "button-definition.ts",
                    text: 'export const buttonDefinition = { name: "button" };\n',
                },
                { path: "extra.ts", text: "export const extra = 1;\n" },
            ],
        }),
    ]);

    const result = await diff({ root, names: ["button"], environment: {} });
    assert.equal(result.ok, true);
    assert.deepEqual(result.components[0].changed, [
        "button.tsx",
        "extra.ts",
        "index.ts",
    ]);
    assert.equal(
        result.components[0].diff,
        [
            "--- src/components/ui/button/button.tsx",
            "+++ src/components/ui/button/button.tsx",
            "@@ -1,3 +1,3 @@",
            " export function button() {",
            "-    return null;",
            "+    return 1;",
            " }",
            "--- src/components/ui/button/extra.ts",
            "+++ src/components/ui/button/extra.ts",
            "@@ -0,0 +1 @@",
            "+export const extra = 1;",
            "--- src/components/ui/button/index.ts",
            "+++ src/components/ui/button/index.ts",
            "@@ -1 +0,0 @@",
            '-export * from "./button";',
            "",
        ].join("\n"),
    );

    const text = await runCli(["diff"], testEnvironment(), root);
    assert.match(
        text.output,
        /^button: behind: the registry changed it \(button\.tsx, extra\.ts, index\.ts\)\n\n--- src/,
    );

    const json = JSON.parse(
        (await runCli(["diff", "--json"], testEnvironment(), root)).output,
    );
    assert.equal(json.components[0].state, "behind");

    assert.deepEqual(
        (await diff({ root, names: ["nope"], environment: {} })).problems,
        [
            '"nope" is not a Component of this app. Run "list" to see the ones it has.',
        ],
    );
});

test("update replaces what the registry changed, and never an edited Component by accident", async () => {
    const root = await appWith(["button", "card"]);
    writeFileSync(
        path.join(root, "src/components/ui/card/card.tsx"),
        "// mine\n",
    );
    release(root, "1.3.0", [
        changed(button, "export const button = 2;\n", {
            needs: ["dialog"],
            packages: { "lucide-react": "0.5.1" },
        }),
        changed(card, "export const card = 2;\n"),
        changed(dialog, "export const dialog = 1;\n", { needs: [] }),
    ]);

    const plan = await update({
        root,
        names: [],
        flags: { dryRun: true },
        environment: {},
    });
    assert.deepEqual(plan.updated, ["button"]);
    assert.equal(
        read(root, "src/components/ui/button/button.tsx").includes("= 2"),
        false,
    );

    const runner = fakeRunner();
    const result = await update({
        root,
        names: [],
        flags: {},
        environment: { run: runner.run },
    });
    assert.equal(result.ok, true);
    assert.deepEqual(result.updated, ["button"]);
    // What the new Button needs came with it.
    assert.deepEqual(result.added, ["dialog"]);
    assert.deepEqual(result.installed, ["lucide-react@0.5.1"]);
    assert.deepEqual(result.kept, [{ name: "card", state: "edited-behind" }]);
    assert.equal(
        read(root, "src/components/ui/button/button.tsx"),
        "export const button = 2;\n",
    );
    assert.equal(read(root, "src/components/ui/card/card.tsx"), "// mine\n");

    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.equal(installed.button.version, "1.3.0");
    assert.equal(installed.card.version, "1.2.3");
    assert.match(
        read(root, "src/components/ui/catalog.ts"),
        /dialogDefinition/,
    );

    const again = await update({ root, names: [], flags: {}, environment: {} });
    assert.deepEqual(again.updated, []);
    assert.deepEqual(again.kept, [{ name: "card", state: "edited-behind" }]);

    const forced = await update({
        root,
        names: ["card"],
        flags: { overwrite: true },
        environment: {},
    });
    assert.deepEqual(forced.updated, ["card"]);
    assert.equal(
        read(root, "src/components/ui/card/card.tsx"),
        "export const card = 2;\n",
    );
});

test("update puts back a folder that is gone, and says what it kept on the command line", async () => {
    const root = await appWith(["button", "card", "dialog"]);
    rmSync(path.join(root, "src/components/ui/card"), { recursive: true });
    writeFileSync(
        path.join(root, "src/components/ui/button/button.tsx"),
        "// mine\n",
    );
    release(root, "1.3.0", [button, card]);
    const environment = testEnvironment();

    const dry = await runCli(["update", "--dry-run"], environment, root);
    assert.equal(
        dry.output,
        'Would update card\nKept button: you edited it. Run "diff button" to see the change, or use --overwrite.\nKept dialog: the registry no longer has it.\n',
    );

    const ran = await runCli(["update"], environment, root);
    assert.match(ran.output, /^Updated card\n/);
    assert.equal(
        existsSync(path.join(root, "src/components/ui/card/card.tsx")),
        true,
    );

    writeFileSync(
        path.join(root, "src/components/ui/button/button.tsx"),
        button.typescript[0].text,
    );
    remove({ root, names: ["dialog"], flags: {} });
    assert.equal(
        (await runCli(["update"], environment, root)).output,
        "Everything is current.\n",
    );

    assert.equal((await runCli(["update", "nope"], environment, root)).code, 1);
});

test("list shows every Component of the registry and where each copied one stands", async () => {
    const root = await appWith(["button"]);
    writeFileSync(
        path.join(root, "src/components/ui/button/button.tsx"),
        "// mine\n",
    );

    const result = await list({ root, environment: {} });
    assert.deepEqual(result, {
        ok: true,
        command: "list",
        version: "1.2.3",
        components: [
            { name: "button", helper: false, state: "edited" },
            { name: "card", helper: false, state: "not added" },
            { name: "dialog", helper: false, state: "not added" },
            { name: "portal", helper: true, state: "not added" },
        ],
    });

    const text = await runCli(["list"], testEnvironment(), root);
    assert.equal(text.output, "button  edited by you\ncard\ndialog\nportal\n");
    assert.equal(
        (await runCli(["list", "x"], testEnvironment(), root)).code,
        1,
    );

    release(root, "1.3.0", [card]);
    const later = await list({ root, environment: {} });
    assert.deepEqual(
        later.components.map(({ name, state }) => [name, state]),
        [
            ["button", "gone"],
            ["card", "not added"],
        ],
    );
});

test("remove deletes a Component, its record and its lines, and stops when another needs it", async () => {
    const root = await appWith(["dialog", "card"]);

    assert.deepEqual(remove({ root, names: ["button"], flags: {} }).problems, [
        '"button" is needed by dialog. Remove it too, or use --force.',
    ]);
    assert.equal(existsSync(path.join(root, "src/components/ui/button")), true);

    const removed = remove({ root, names: ["dialog"], flags: {} });
    assert.deepEqual(removed.removed, ["dialog"]);
    assert.equal(
        existsSync(path.join(root, "src/components/ui/dialog")),
        false,
    );
    assert.equal(existsSync(path.join(root, "src/components/ui/button")), true);
    assert.deepEqual(
        Object.keys(JSON.parse(read(root, "linen.config.json")).installed),
        ["button", "card"],
    );
    assert.ok(
        !read(root, "src/components/ui/catalog.ts").includes("dialogDefinition"),
    );
    assert.ok(
        !read(root, "src/components/ui/components.ts").includes("Dialog"),
    );

    // Both at once is fine, and --force removes what is still needed.
    const second = await appWith(["dialog"]);
    assert.equal(
        remove({ root: second, names: ["button", "dialog"], flags: {} }).ok,
        true,
    );
    const third = await appWith(["dialog"]);
    assert.equal(
        remove({ root: third, names: ["button"], flags: { force: true } }).ok,
        true,
    );

    assert.deepEqual(remove({ root, names: [], flags: {} }).problems, [
        'remove needs the name of a Component, as in "remove button".',
    ]);
    assert.deepEqual(remove({ root, names: ["nope"], flags: {} }).problems, [
        '"nope" is not a Component of this app. Run "list" to see the ones it has.',
    ]);

    const text = await runCli(["remove", "card"], testEnvironment(), root);
    assert.equal(text.output, "Removed card\n");
    const failed = await runCli(
        ["remove", "card", "--json"],
        testEnvironment(),
        root,
    );
    assert.equal(failed.code, 1);
});

test("remove never uninstalls a package", async () => {
    const root = appWithRegistry([
        registryComponent("button", { packages: { "lucide-react": "0.5.1" } }),
    ]);
    const runner = fakeRunner();
    await add({
        root,
        names: ["button"],
        flags: {},
        environment: { run: runner.run },
    });
    remove({ root, names: ["button"], flags: {} });

    assert.equal(runner.calls.length, 1);
});

test("doctor finds nothing wrong in a sound app, and names each thing that is", async () => {
    const root = await appWith(["dialog"]);
    assert.deepEqual(doctor({ root }), {
        ok: true,
        command: "doctor",
    });
    assert.equal(
        (await runCli(["doctor"], testEnvironment(), root)).output,
        "Nothing is wrong.\n",
    );

    rmSync(path.join(root, "src/components/ui/button"), { recursive: true });
    writeFileSync(
        path.join(root, "src/components/ui/catalog.ts"),
        "// edited\n",
    );
    rmSync(path.join(root, "src/components/ui/components.ts"));
    rmSync(path.join(root, "src/app/globals.css"));
    installLibrary(root, "2.0.0");
    editManifest(root, (manifest) => {
        manifest.devDependencies.tailwindcss = "^3.0.0";
    });

    const result = doctor({ root });
    assert.equal(result.ok, false);
    assert.deepEqual(result.problems, [
        "This app has tailwindcss ^3.0.0. It needs Tailwind CSS 4.3 or later.",
        "src/app/globals.css, which linen.config.json names, was not found.",
        'button is recorded in linen.config.json, but its folder is gone. Run "add button" or "remove button".',
        'dialog needs button, which is missing. Run "add button".',
        'dialog was copied for linen-ui 1.2.3, and the app has 2.0.0. Run "update dialog".',
        'src/components/ui/catalog.ts is out of step with linen.config.json. Run "update" to write it again.',
        'src/components/ui/components.ts is out of step with linen.config.json. Run "update" to write it again.',
    ]);

    const run = await runCli(["doctor", "--json"], testEnvironment(), root);
    assert.equal(run.code, 1);
    assert.equal(JSON.parse(run.output).problems.length, 7);
    assert.equal(
        (await runCli(["doctor", "x"], testEnvironment(), root)).code,
        1,
    );
});

test("doctor without a config or without the library says so", async () => {
    const root = await appWith([]);
    rmSync(path.join(root, "node_modules"), { recursive: true });
    assert.deepEqual(doctor({ root }).problems, [
        "linen-ui is not installed. Install your packages.",
    ]);

    rmSync(path.join(root, "linen.config.json"));
    assert.deepEqual(doctor({ root }).problems, [
        'No linen.config.json was found. Run "npx linen-ui init" first.',
    ]);
});

test("a command that needs the registry says when the app is not set up", async () => {
    const root = await appWith([]);
    rmSync(path.join(root, "node_modules"), { recursive: true });

    for (const run of [
        () => diff({ root, names: [], environment: {} }),
        () => update({ root, names: [], flags: {}, environment: {} }),
        () => list({ root, environment: {} }),
    ]) {
        assert.match(
            (await run()).problems[0],
            /linen-ui is not installed in /,
        );
    }

    installLibrary(root, "7.7.7");
    assert.deepEqual((await list({ root, environment: {} })).problems, [
        'The registry has no files for version 7.7.7 of linen-ui. Install a released version, or check "registry" in linen.config.json.',
    ]);

    rmSync(path.join(root, "linen.config.json"));
    assert.match(
        (await list({ root, environment: {} })).problems[0],
        /No linen\.config\.json was found/,
    );
});

test("remove --dry-run shows what would go and removes nothing", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });

    const outcome = await run(root, ["remove", "alpha", "--dry-run"]);
    assert.equal(outcome.code, 0);
    assert.equal(outcome.output, "Would remove alpha\n");
    assert.equal(existsSync(path.join(root, "src/components/ui/alpha")), true);
    assert.equal(
        JSON.parse(read(root, "linen.config.json")).installed.alpha !==
            undefined,
        true,
    );

    const json = JSON.parse(
        (await run(root, ["remove", "alpha", "--dry-run", "--json"])).output,
    );
    assert.equal(json.dryRun, true);
    assert.deepEqual(json.removed, ["alpha"]);
});

test("a Component with a sub-folder or a file of the user's counts as edited, and update keeps it", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const folder = path.join(root, "src/components/ui/alpha");
    mkdirSync(path.join(folder, "__tests__"));
    writeFileSync(path.join(folder, "__tests__/a.test.ts"), "// mine\n");

    assert.deepEqual(foreignEntries(folder), ["__tests__/"]);

    // The registry has a newer alpha, so the Component is also behind.
    const registry = path.join(registryFolder(root), "alpha.json");
    writeFileSync(
        registry,
        JSON.stringify({
            ...alpha,
            typescript: [
                { path: "alpha.tsx", text: "export const alpha = 2;\n" },
                {
                    path: "alpha-definition.ts",
                    text: 'export const alphaDefinition = { name: "alpha" };\n',
                },
                { path: "index.ts", text: 'export * from "./alpha";\n' },
            ],
        }),
    );

    const plan = await update({
        root,
        names: [],
        flags: {},
        environment: {},
    });
    assert.deepEqual(plan.updated, []);
    assert.deepEqual(plan.kept, [{ name: "alpha", state: "edited-behind" }]);
    assert.equal(
        read(root, "src/components/ui/alpha/__tests__/a.test.ts"),
        "// mine\n",
    );

    const shown = await run(root, ["diff", "alpha"]);
    assert.match(shown.output, /edited by you, and the registry changed it/);
    assert.match(shown.output, /__tests__\//);

    // With --overwrite the person has agreed.
    await update({
        root,
        names: [],
        flags: { overwrite: true },
        environment: {},
    });
    assert.equal(existsSync(path.join(folder, "__tests__")), false);
});

test("remove refuses an edited Component and a file the user added, unless --overwrite", async () => {
    const root = appWithRegistry([alpha, beta]);
    await add({ root, names: ["alpha", "beta"], flags: {}, environment: {} });
    writeFileSync(path.join(root, "src/components/ui/alpha/alpha.tsx"), "x\n");
    writeFileSync(path.join(root, "src/components/ui/beta/notes.md"), "mine\n");

    const refused = await run(root, ["remove", "alpha", "beta"]);
    assert.equal(refused.code, 1);
    assert.match(refused.output, /"alpha" has changes of yours/);
    assert.match(refused.output, /"beta" has changes of yours/);
    assert.match(refused.output, /--overwrite/);
    assert.equal(existsSync(path.join(root, "src/components/ui/alpha")), true);
    assert.equal(existsSync(path.join(root, "src/components/ui/beta")), true);
    assert.equal(
        Object.keys(JSON.parse(read(root, "linen.config.json")).installed)
            .length,
        2,
    );

    const json = await run(root, ["remove", "alpha", "--json"]);
    assert.equal(json.code, 1);
    assert.equal(JSON.parse(json.output).ok, false);

    const removed = await run(root, [
        "remove",
        "alpha",
        "alpha",
        "--overwrite",
        "--json",
    ]);
    assert.equal(removed.code, 0);
    assert.deepEqual(JSON.parse(removed.output).removed, ["alpha"]);
    assert.equal(existsSync(path.join(root, "src/components/ui/alpha")), false);
});

test("remove treats a name given twice as one", () => {
    const root = appWithRegistry([alpha]);

    return add({ root, names: ["alpha"], flags: {}, environment: {} }).then(
        () => {
            const result = remove({
                root,
                names: ["alpha", "alpha"],
                flags: {},
            });
            assert.equal(result.ok, true);
            assert.deepEqual(
                /** @type {{ removed: string[] }} */ (result).removed,
                ["alpha"],
            );
        },
    );
});

test("doctor judges a needed Component by its folder, and names a folder it does not track", async () => {
    const needy = registryComponent("alpha", { needs: ["beta"] });
    const root = appWithRegistry([needy, beta]);
    // The user already has a beta folder, which no record names.
    mkdirSync(path.join(root, "src/components/ui/beta"), { recursive: true });
    writeFileSync(path.join(root, "src/components/ui/beta/beta.tsx"), "x\n");

    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const asked = await add({
        root,
        names: ["beta"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(/** @type {{ skipped: string[] }} */ (asked).skipped, [
        "beta",
    ]);

    const found = doctor({ root });
    assert.equal(found.ok, true);
    assert.match(
        /** @type {{ notes: string[] }} */ (found).notes[0] ?? "",
        /alpha needs beta\. Its folder is there, but linen\.config\.json does not record it: it is your own folder/,
    );
    const outcome = await run(root, ["doctor"]);
    assert.equal(outcome.code, 0);
    assert.match(
        outcome.output,
        /^Nothing is wrong\.\nNote: alpha needs beta\./,
    );

    // Without the folder it is a real problem.
    const empty = appWithRegistry([needy, beta]);
    await add({ root: empty, names: ["alpha"], flags: {}, environment: {} });
    await run(empty, ["remove", "beta", "--force"]);
    const missing = doctor({ root: empty });
    assert.equal(missing.ok, false);
    assert.match(
        /** @type {{ problems: string[] }} */ (missing).problems[0] ?? "",
        /alpha needs beta, which is missing\. Run "add beta"\./,
    );
});

test("a file that differs only by its final line break shows as edited, with a diff that says so", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const file = path.join(root, "src/components/ui/alpha/alpha.tsx");
    writeFileSync(
        file,
        read(root, "src/components/ui/alpha/alpha.tsx").trimEnd(),
    );

    const shown = await run(root, ["diff", "alpha"]);
    assert.match(shown.output, /alpha: edited by you \(alpha\.tsx\)/);
    assert.match(shown.output, /\\ No newline at end of file/);

    // Line endings stay out of it, as in the hash.
    writeFileSync(
        file,
        read(root, "src/components/ui/alpha/alpha.tsx").replaceAll(
            "\n",
            "\r\n",
        ) + "\r\n",
    );
    const crlf = JSON.parse((await run(root, ["diff", "--json"])).output);
    assert.equal(crlf.components[0].state, "current");
});

test("list and update do not compute diffs they never show", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    writeFileSync(path.join(root, "src/components/ui/alpha/alpha.tsx"), "x\n");

    const config = JSON.parse(read(root, "linen.config.json"));
    const flat = statusOf({
        root,
        config,
        name: "alpha",
        component: alpha,
        withDiff: false,
    });
    assert.deepEqual(flat.changed, ["alpha.tsx"]);
    assert.equal(flat.diff, "");
    assert.notEqual(
        statusOf({ root, config, name: "alpha", component: alpha }).diff,
        "",
    );

    const listed = JSON.parse((await run(root, ["list", "--json"])).output);
    assert.equal(listed.components[0].state, "edited");
});

test("isSystemFile names the files an operating system or an editor leaves, and no ordinary file", () => {
    for (const name of [
        ".DS_Store",
        "Thumbs.db",
        "thumbs.db",
        "desktop.ini",
        ".directory",
        "button.tsx~",
        "~",
        ".button.tsx.swp",
        ".button.tsx.swo",
        ".button.tsx.swn",
        "a.swa",
    ]) {
        assert.equal(isSystemFile(name), true, name);
    }
    for (const name of [
        "button.tsx",
        "notes.txt",
        "index.ts",
        // A file that keeps a folder in git is the user's, so it counts.
        ".gitkeep",
        "a.swq",
        "swp",
        "thumbs.db.bak",
    ]) {
        assert.equal(isSystemFile(name), false, name);
    }
});

test("system files in a Component folder do not make it edited, and remove still removes it", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    const folder = path.join(root, "src/components/ui/alpha");
    writeFileSync(path.join(folder, ".DS_Store"), "x");
    writeFileSync(path.join(folder, "Thumbs.db"), "x");
    writeFileSync(path.join(folder, "alpha.tsx~"), "x");
    mkdirSync(path.join(folder, ".directory"));

    assert.deepEqual(foreignEntries(folder), []);
    const states = JSON.parse((await run(root, ["list", "--json"])).output);
    assert.equal(
        JSON.stringify(states).includes('"edited"'),
        false,
        JSON.stringify(states),
    );
    const diffed = JSON.parse((await run(root, ["diff", "--json"])).output);
    assert.equal(diffed.components[0].state, "current");

    // A file that is the user's still counts.
    writeFileSync(path.join(folder, ".gitkeep"), "");
    const kept = JSON.parse((await run(root, ["diff", "--json"])).output);
    assert.equal(kept.components[0].state, "edited");
    rmSync(path.join(folder, ".gitkeep"));

    const removed = await remove({
        root,
        names: ["alpha"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(/** @type {{ removed: string[] }} */ (removed).removed, [
        "alpha",
    ]);
    assert.equal(existsSync(folder), false);
});

test("after an upgrade that changed nothing, update moves the record on and doctor agrees", async () => {
    const button = registryComponent("button");
    const card = registryComponent("card");
    const root = appWithRegistry([button, card]);
    await add({ root, names: ["button", "card"], flags: {}, environment: {} });
    writeFileSync(
        path.join(root, "src/components/ui/card/card.tsx"),
        "// mine\n",
    );

    // A new version of the library whose registry has the same files.
    const { registry } = JSON.parse(read(root, "linen.config.json"));
    const folder = path.join(fileURLToPath(registry), "1.3.0");
    mkdirSync(folder, { recursive: true });
    writeFileSync(
        path.join(folder, "index.json"),
        JSON.stringify({
            version: "1.3.0",
            components: [button, card].map(({ name, helper, needs }) => ({
                name,
                helper,
                needs,
            })),
        }),
    );
    for (const component of [button, card]) {
        writeFileSync(
            path.join(folder, `${component.name}.json`),
            JSON.stringify({ ...component, version: "1.3.0" }),
        );
    }
    installLibrary(root, "1.3.0");

    assert.equal(doctor({ root }).ok, false);

    const plan = await update({
        root,
        names: [],
        flags: { dryRun: true },
        environment: {},
    });
    assert.deepEqual(plan.updated, []);
    assert.equal(
        JSON.parse(read(root, "linen.config.json")).installed.button.version,
        "1.2.3",
    );

    const result = await update({
        root,
        names: [],
        flags: {},
        environment: {},
    });
    assert.deepEqual(result.updated, []);
    assert.deepEqual(result.kept, [{ name: "card", state: "edited" }]);

    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.equal(installed.button.version, "1.3.0");
    // An edited Component whose registry files did not change moves on too.
    assert.equal(installed.card.version, "1.3.0");
    assert.equal(read(root, "src/components/ui/card/card.tsx"), "// mine\n");
    assert.deepEqual(doctor({ root }), {
        ok: true,
        command: "doctor",
    });
});

test("a name given twice is compared, shown and updated once", async () => {
    const root = await appWith(["button"]);
    release(root, "1.3.0", [changed(button, "// new\n")]);

    const shown = await diff({
        root,
        names: ["button", "button"],
        environment: {},
    });
    assert.deepEqual(
        shown.components.map(({ name }) => name),
        ["button"],
    );

    const result = await update({
        root,
        names: ["button", "button"],
        flags: {},
        environment: {},
    });
    assert.deepEqual(result.updated, ["button"]);
});

test("a run reads the index once and the Components side by side", async () => {
    const components = Array.from({ length: 12 }, (_, index) =>
        registryComponent(`part${index}`),
    );
    const names = components.map(({ name }) => name);
    const root = appWithRegistry(components);
    await add({ root, names, flags: {}, environment: {} });
    const config = JSON.parse(read(root, "linen.config.json"));
    const folder = registryFolder(root);
    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({ ...config, registry: "https://registry.test" }),
    );

    /** @type {string[]} */
    let asked = [];
    let open = 0;
    let most = 0;
    const environment = {
        /** @type {import("./registry.mjs").FetcherType} */
        fetcher: async (url) => {
            const file = url.split("/").at(-1) ?? "";
            asked.push(file);
            open += 1;
            most = Math.max(most, open);
            await setImmediate();
            open -= 1;

            return new Response(readFileSync(path.join(folder, file)));
        },
    };
    for (const run of [
        () => list({ root, environment }),
        () => diff({ root, names: [], environment }),
        () => update({ root, names: [], flags: {}, environment }),
        () => add({ root, names, flags: { overwrite: true }, environment }),
    ]) {
        asked = [];
        most = 0;
        assert.equal((await run()).ok, true);
        assert.deepEqual(
            asked.toSorted(),
            ["index.json", ...names.map((name) => `${name}.json`)].sort(),
        );
        assert.equal(most, components.length);
    }
});

test("remove that stops half way names what went, and the record holds the rest", async (context) => {
    const root = appWithRegistry([alpha, beta]);
    await add({ root, names: ["alpha", "beta"], flags: {}, environment: {} });

    const { rmSync: original } = fs;
    context.mock.method(
        fs,
        "rmSync",
        (/** @type {string} */ target, /** @type {object} */ options) => {
            if (path.basename(target) === "beta") {
                throw Object.assign(new Error("busy"), {
                    code: "EBUSY",
                    path: target,
                });
            }
            original(target, options);
        },
    );
    syncBuiltinESMExports();
    let result;
    try {
        result = remove({ root, names: ["alpha", "beta"], flags: {} });
    } finally {
        context.mock.restoreAll();
        syncBuiltinESMExports();
    }

    assert.equal(result.ok, false);
    assert.match(result.problems[0], /EBUSY at .*beta/);
    assert.equal(result.problems[1], "Removed before it stopped: alpha.");
    const { installed } = JSON.parse(read(root, "linen.config.json"));
    assert.deepEqual(Object.keys(installed), ["beta"]);
    const catalog = read(root, "src/components/ui/catalog.ts");
    assert.ok(catalog.includes("betaDefinition"));
    assert.ok(!catalog.includes("alphaDefinition"));
});

test("update writes a generated file again that was edited or deleted", async () => {
    const root = await appWith(["button"]);
    const catalog = path.join(root, "src/components/ui/catalog.ts");
    const before = readFileSync(catalog, "utf8");
    writeFileSync(catalog, "// edited\n");
    rmSync(path.join(root, "src/components/ui/components.ts"));
    assert.equal(doctor({ root }).ok, false);

    assert.equal(
        (await runCli(["update", "--dry-run"], testEnvironment(), root)).output,
        "Would write src/components/ui/catalog.ts\nWould write src/components/ui/components.ts\n",
    );
    assert.equal(readFileSync(catalog, "utf8"), "// edited\n");

    const { output } = await runCli(["update"], testEnvironment(), root);
    assert.equal(
        output,
        "Wrote src/components/ui/catalog.ts\nWrote src/components/ui/components.ts\n",
    );
    assert.equal(readFileSync(catalog, "utf8"), before);
    assert.equal(doctor({ root }).ok, true);
    assert.equal(
        (await runCli(["update"], testEnvironment(), root)).output,
        "Everything is current.\n",
    );
});

test("a Component that lost its folder and its place in the registry does not stop update", async () => {
    const root = await appWith(["button", "card"]);
    rmSync(path.join(root, "src/components/ui/card"), { recursive: true });
    release(root, "1.3.0", [changed(button, "// new\n")]);

    const result = await update({
        root,
        names: [],
        flags: {},
        environment: {},
    });
    assert.ok(result.ok);
    assert.deepEqual(result.updated, ["button"]);
    assert.deepEqual(result.kept, [{ name: "card", state: "gone" }]);
});

test("add and remove name what they did when linen.config.json cannot be written", async (context) => {
    const root = appWithRegistry([alpha, beta]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });

    const { writeFileSync: original } = fs;
    context.mock.method(
        fs,
        "writeFileSync",
        (/** @type {string} */ file, /** @type {string} */ text) => {
            if (path.basename(file) === "linen.config.json") {
                throw Object.assign(new Error("denied"), { code: "EPERM" });
            }
            original(file, text);
        },
    );
    syncBuiltinESMExports();
    let added;
    let removed;
    try {
        added = await add({
            root,
            names: ["beta"],
            flags: {},
            environment: {},
        });
        removed = remove({ root, names: ["alpha"], flags: {} });
    } finally {
        context.mock.restoreAll();
        syncBuiltinESMExports();
    }

    assert.equal(added.problems[1], "Copied before it stopped: beta.");
    assert.equal(removed.problems[1], "Removed before it stopped: alpha.");
});

test("a Component whose folder is gone can still be removed", async () => {
    const root = await appWith(["card"]);
    rmSync(path.join(root, "src/components/ui/card"), { recursive: true });

    assert.equal(remove({ root, names: ["card"], flags: {} }).ok, true);
    assert.deepEqual(JSON.parse(read(root, "linen.config.json")).installed, {});
});

test("update prints what a new version installs, adds and keeps", async () => {
    const root = appWithRegistry([alpha, beta]);
    await run(root, ["add", "alpha", "beta"]);
    const icon = registryComponent("icon");
    release(root, "1.3.0", [
        changed(alpha, "// new\n", {
            needs: ["icon"],
            packages: { "some-package": "1.0.0" },
        }),
        icon,
    ]);

    assert.equal(
        (await run(root, ["update"])).output,
        "Installed some-package@1.0.0\nUpdated alpha\nAdded icon\nKept beta: the registry no longer has it.\n",
    );
});

test("a file where a Component folder should be is one sentence", async () => {
    const root = await appWith(["button"]);
    const folder = path.join(root, "src/components/ui/button");
    rmSync(folder, { recursive: true });
    writeFileSync(folder, "x");

    for (const command of ["list", "diff", "update"]) {
        assert.match(
            (await runCli([command], testEnvironment(), root)).output,
            /^A file or folder could not be read or changed \(ENOTDIR at .*button\)\.\n$/,
        );
    }
});

test("list says a helper the registry dropped is a helper", async () => {
    const helper = registryComponent("helper", { helper: true });
    const root = appWithRegistry([alpha, helper]);
    await add({ root, names: ["helper"], flags: {}, environment: {} });
    release(root, "1.3.0", [alpha]);

    const result = await list({ root, environment: {} });
    assert.ok(result.ok);
    assert.deepEqual(result.components.at(-1), {
        name: "helper",
        helper: true,
        state: "gone",
    });
});

test("an empty file the user added is named as a change", async () => {
    const root = await appWith(["button"]);
    writeFileSync(path.join(root, "src/components/ui/button/empty.ts"), "");

    const result = await diff({ root, names: [], environment: {} });
    assert.ok(result.ok);
    assert.deepEqual(result.components, [
        { name: "button", state: "edited", changed: ["empty.ts"], diff: "" },
    ]);
});

test("the registry's change made by hand counts as current, and update records it", async () => {
    const root = await appWith(["button"]);
    release(root, "1.3.0", [
        changed(button, "// new\n", {
            needs: ["card"],
            packages: { "some-icons": "2.0.0" },
        }),
        card,
    ]);
    const file = path.join(root, "src/components/ui/button", "button.tsx");
    // Line endings do not count.
    writeFileSync(file, "// new\r\n");
    editManifest(root, (manifest) => {
        manifest.dependencies["some-icons"] = "^1.0.0";
    });
    const icons = path.join(root, "node_modules/some-icons");
    mkdirSync(icons);
    writeFileSync(path.join(icons, "package.json"), '{ "version": "1.0.0" }');

    assert.match((await run(root, ["list"])).output, /^button +current$/m);
    const plan = await run(root, ["update", "--dry-run"]);
    assert.match(plan.output, /^Would update button$/m);
    assert.equal(readFileSync(file, "utf8"), "// new\r\n");

    // What the new version needs comes with it, and the note is passed on.
    assert.match(
        (await run(root, ["update"])).output,
        /^Updated button\nAdded card\nNote: some-icons 1\.0\.0 is installed,/,
    );
    assert.equal(doctor({ root }).ok, true);
    assert.equal(
        (await run(root, ["update"])).output,
        "Everything is current.\n",
    );

    // One edit on top of the registry's files is an edit again.
    writeFileSync(file, "// new\n// mine\n");
    assert.match(
        (await run(root, ["list"])).output,
        /^button +edited by you$/m,
    );
});

test("update --overwrite replaces an edited Component by name, and leaves a current one and a gone one", async () => {
    const root = await appWith(["button", "card", "dialog", "portal"]);
    for (const name of ["button", "card"]) {
        writeFileSync(
            path.join(root, `src/components/ui/${name}/${name}.tsx`),
            "// mine\n",
        );
    }
    release(root, "1.3.0", [button, card, portal]);

    const one = await update({
        root,
        names: ["card"],
        flags: { overwrite: true },
        environment: {},
    });
    assert.deepEqual(one, {
        ok: true,
        command: "update",
        dryRun: false,
        updated: ["card"],
        added: [],
        kept: [],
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
        read(root, "src/components/ui/button/button.tsx"),
        "// mine\n",
    );

    assert.equal(
        (await run(root, ["update", "--overwrite"])).output,
        "Updated button\nKept dialog: the registry no longer has it.\n",
    );
});

test("an update that add stops changes nothing and says why", async () => {
    const root = await appWith(["button"]);
    release(root, "1.3.0", [
        changed(button, "export const button = 2;\n", {
            packages: { "lucide-react": "0.5.1" },
        }),
    ]);
    const before = read(root, "linen.config.json");

    const result = await update({
        root,
        names: [],
        flags: {},
        environment: { run: fakeRunner(1).run },
    });

    assert.equal(result.ok, false);
    assert.equal(result.command, "update");
    assert.match(result.problems[0], /lucide-react@0\.5\.1" failed\./);
    assert.equal(read(root, "linen.config.json"), before);
});

test("remove names every Component that needs one, and says when the app is not set up", async () => {
    const root = appWithRegistry([
        button,
        dialog,
        registryComponent("menu", { needs: ["button"] }),
    ]);
    assert.equal((await run(root, ["add", "dialog", "menu"])).code, 0);
    assert.equal(
        (await run(root, ["remove", "button"])).output,
        '"button" is needed by dialog, menu. Remove them too, or use --force.\n',
    );

    rmSync(path.join(root, "linen.config.json"));
    assert.equal(
        (await run(root, ["remove", "button"])).output,
        'No linen.config.json was found. Run "npx linen-ui init" first.\n',
    );
});

test("doctor takes the alias from linen.config.json, and without one also names what the app lacks", async () => {
    const root = await appWith([]);
    writeFileSync(path.join(root, "tsconfig.json"), "{}");
    assert.equal(doctor({ root }).ok, true);

    rmSync(path.join(root, "linen.config.json"));
    const { problems } = doctor({ root });
    assert.equal(problems.length, 2);
    assert.match(problems[0], /^tsconfig\.json has no import alias/);
    assert.match(problems[1], /^No linen\.config\.json was found\./);
});

test("generated files that a checkout gave Windows line endings are in step", async () => {
    const root = await appWith(["button"]);
    for (const file of ["catalog.ts", "components.ts"]) {
        const target = `src/components/ui/${file}`;
        writeFileSync(
            path.join(root, target),
            read(root, target).replaceAll("\n", "\r\n"),
        );
    }

    assert.equal(doctor({ root }).ok, true);
});

test("remove refuses a Component that holds a folder of the user's", async () => {
    const root = await appWith(["card"]);
    const mine = "src/components/ui/card/stories/card.stories.tsx";
    mkdirSync(path.dirname(path.join(root, mine)));
    writeFileSync(path.join(root, mine), "// mine\n");

    const refused = await run(root, ["remove", "card"]);
    assert.equal(refused.code, 1);
    assert.match(refused.output, /^"card" has changes of yours/);
    assert.equal(read(root, mine), "// mine\n");
});

test("a file with other line endings is not listed among the changed ones", async () => {
    const root = await appWith(["card"]);
    const index = "src/components/ui/card/index.ts";
    writeFileSync(
        path.join(root, index),
        read(root, index).replaceAll("\n", "\r\n"),
    );
    release(root, "1.3.0", [changed(card, "export const card = 2;\n")]);

    const result = await diff({ root, names: [], environment: {} });
    assert.equal(result.components[0].state, "behind");
    assert.deepEqual(result.components[0].changed, ["card.tsx"]);
});

test("doctor passes with a note for an edited Component the registry changed, and after update for one it dropped", async () => {
    const root = await appWith(["button", "card", "portal"]);
    const mine = "// the registry's change, and mine\n";
    writeFileSync(path.join(root, "src/components/ui/card/card.tsx"), mine);
    release(root, "1.3.0", [button, changed(card, "export const card = 2;\n")]);
    const note = 'card was copied for linen-ui 1.2.3, and the app has 1.3.0. You edited it, so run "diff card" to see what the registry would change.';

    // A Component nobody edited is wrong until `update` has seen it.
    assert.deepEqual(doctor({ root }), {
        ok: false,
        command: "doctor",
        problems: ["button", "portal"].map(
            (name) =>
                `${name} was copied for linen-ui 1.2.3, and the app has 1.3.0. Run "update ${name}".`,
        ),
        notes: [note],
    });

    const result = await update({
        root,
        names: [],
        flags: {},
        environment: {},
    });
    assert.deepEqual(result.updated, []);
    assert.deepEqual(result.kept, [
        { name: "card", state: "edited-behind" },
        { name: "portal", state: "gone" },
    ]);
    const checked = await run(root, ["doctor"]);
    assert.equal(checked.code, 0);
    assert.equal(checked.output, `Nothing is wrong.\nNote: ${note}\n`);
    assert.equal(read(root, "src/components/ui/card/card.tsx"), mine);

    // The states are still told apart.
    assert.match(
        (await run(root, ["list"])).output,
        /card +edited by you, and the registry changed it\nportal +no longer in the registry\n/,
    );
});

test("doctor names a stylesheet without the theme, and init repairs it", async () => {
    const root = await appWith([]);
    const css = path.join(root, "src/app/globals.css");
    const problem = 'src/app/globals.css does not have the theme. Run "npx linen-ui init" to add it. If another file has it, name that one as "css" in linen.config.json.';
    for (const text of ['@import "tailwindcss";\n', ""]) {
        writeFileSync(css, text);
        assert.deepEqual(doctor({ root }), {
            ok: false,
            command: "doctor",
            problems: [problem],
        });
    }

    assert.equal((await run(root, ["init"])).code, 0);
    assert.equal(doctor({ root }).ok, true);
});

test("doctor gives the note of init for a Vite config without an alias", () => {
    const root = fixtureApp("vite");
    const environment = testEnvironment(fakeRunner().run);
    installLibrary(root, "1.2.3");
    writeFileSync(path.join(root, "vite.config.ts"), "export default {};\n");
    const { notes } = init({ root, flags: {}, environment });

    assert.equal(notes.length, 1);
    assert.deepEqual(doctor({ root }), { ok: true, command: "doctor", notes });
});
