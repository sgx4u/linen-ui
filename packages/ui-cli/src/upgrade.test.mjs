import assert from "node:assert/strict";
import { appendFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { PassThrough } from "node:stream";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { askAtTerminal, runCli } from "./cli.mjs";
import { createAnswer } from "./mcp.mjs";
import { newestVersions } from "./registry.mjs";
import {
    appWithRegistry,
    editManifest,
    installLibrary,
    read,
    registryComponent,
    runCliWithoutNote,
    testEnvironment,
} from "./testing.mjs";

const needsOfE = { needs: ["a", "b", "c"] };

/**
 * The Components a to e of a version. Each file says which version it is of,
 * and `e` needs a, b and c.
 *
 * @param {string} version
 */
function components(version) {
    return ["a", "b", "c", "d", "e"].map((name) =>
        registryComponent(name, {
            version,
            ...(name === "e" ? needsOfE : {}),
            typescript: [
                { path: `${name}.tsx`, text: `// ${name} of ${version}\n` },
                {
                    path: `${name}-definition.ts`,
                    text: `export const ${name}Definition = {};\n`,
                },
                { path: "index.ts", text: `export * from "./${name}";\n` },
            ],
        }),
    );
}

/**
 * An app on 1.2.3 that has a, b, c and d, with b edited, and a registry that
 * also has 1.5.0.
 *
 * @param {Record<string, unknown>} [newest] What `versions.json` says.
 */
async function appBehind(newest = { 1: "1.5.0" }) {
    const root = appWithRegistry(components("1.2.3"));
    const registry = fileURLToPath(
        JSON.parse(read(root, "linen.config.json")).registry,
    );
    const folder = path.join(registry, "1.5.0");
    mkdirSync(folder);
    const index = JSON.parse(read(registry, "1.2.3/index.json"));
    writeFileSync(
        path.join(folder, "index.json"),
        JSON.stringify({ ...index, version: "1.5.0" }),
    );
    for (const component of components("1.5.0")) {
        writeFileSync(
            path.join(folder, `${component.name}.json`),
            JSON.stringify(component),
        );
    }
    const added = await runCli(
        ["add", "a", "b", "c", "d"],
        testEnvironment(),
        root,
    );
    assert.equal(added.code, 0, added.output);
    appendFileSync(path.join(root, "src/components/ui/b/b.tsx"), "// mine\n");
    writeFileSync(
        path.join(registry, "versions.json"),
        JSON.stringify({ newest }),
    );

    return root;
}

/**
 * What the run asks and installs. The package manager puts the version it is
 * given into the app, and each question gets the next answer.
 *
 * @param {boolean[]} [answers] Nobody can answer when it is left out.
 */
function person(answers) {
    /** @type {string[]} */
    const questions = [];
    /** @type {string[]} */
    const installs = [];
    const environment = {
        ...testEnvironment((file, args, cwd) => {
            const wanted = args.find((one) => one.startsWith("linen-ui@"));
            installs.push(`${path.basename(cwd)}: ${args.join(" ")}`);
            if (wanted) installLibrary(cwd, wanted.replace("linen-ui@", ""));

            return { status: 0 };
        }),
        ...(answers && {
            ask: async (/** @type {string} */ question) => {
                questions.push(question);

                return answers.shift() ?? false;
            },
        }),
    };

    return { environment, questions, installs };
}

/**
 * The version in each Component of the app, with `+` after an edited one.
 *
 * @param {string} root
 */
function versionsIn(root) {
    const base = "src/components/ui";

    return Object.fromEntries(
        readdirSync(path.join(root, base), { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map(({ name }) => {
                const text = read(root, `${base}/${name}/${name}.tsx`);

                return [
                    name,
                    `${/of (\S+)/.exec(text)?.[1]}${text.includes("mine") ? "+" : ""}`,
                ];
            }),
    );
}

test("yes upgrades the package and what the user did not edit, and a no keeps the edited one", async () => {
    const root = await appBehind();
    const { environment, questions, installs } = person([true, false]);
    const { code, output } = await runCliWithoutNote(
        ["add", "e"],
        environment,
        root,
    );

    assert.equal(code, 0, output);
    assert.deepEqual(questions, [
        "linen-ui 1.5.0 is available. You have 1.2.3.\nIt has fixes and improvements, and no breaking changes. Upgrade?",
        "b has changes of yours, and there is a newer version of it. Overwrite your changes?",
    ]);
    assert.equal(installs.length, 1);
    assert.match(installs[0] ?? "", /linen-ui@1\.5\.0$/);
    assert.deepEqual(versionsIn(root), {
        a: "1.5.0",
        b: "1.2.3+",
        c: "1.5.0",
        d: "1.5.0",
        e: "1.5.0",
    });
    assert.equal(
        output,
        'Upgraded linen-ui 1.2.3 to 1.5.0\nUpdated a\nUpdated c\nUpdated d\nAdded e\nKept b: you edited it. Run "diff b" to see the change, or use --overwrite.\n',
    );
});

test("a second yes takes the new version of the edited Component", async () => {
    const root = await appBehind();
    const { environment } = person([true, true]);
    const { output } = await runCliWithoutNote(["add", "e"], environment, root);

    assert.equal(versionsIn(root)["b"], "1.5.0");
    assert.match(output, /^Updated b$/m);
    assert.doesNotMatch(output, /Kept/);
});

test("no takes the files of the installed version and changes nothing else", async () => {
    const root = await appBehind();
    const { environment, questions, installs } = person([false]);
    const { output } = await runCliWithoutNote(["add", "e"], environment, root);

    assert.equal(questions.length, 1);
    assert.deepEqual(installs, []);
    assert.deepEqual(versionsIn(root), {
        a: "1.2.3",
        b: "1.2.3+",
        c: "1.2.3",
        d: "1.2.3",
        e: "1.2.3",
    });
    assert.equal(output, "Added e\n");
});

test("update makes the same offer, and says what it replaced", async () => {
    const root = await appBehind();
    const { environment } = person([true, false]);
    const { output } = await runCliWithoutNote(["update"], environment, root);

    assert.equal(
        output,
        'Upgraded linen-ui 1.2.3 to 1.5.0\nUpdated a\nUpdated c\nUpdated d\nKept b: you edited it. Run "diff b" to see the change, or use --overwrite.\n',
    );
});

test("when nobody can answer, nothing is upgraded and a note says how", async () => {
    const root = await appBehind();
    const { environment, installs } = person();
    const { output } = await runCli(["add", "e", "--json"], environment, root);

    assert.equal(
        JSON.parse(output).notes[0],
        "linen-ui 1.5.0 is available, and the app has 1.2.3. Use --upgrade to take it, with every Component you did not edit.",
    );
    assert.deepEqual(installs, []);
    assert.equal(versionsIn(root)["e"], "1.2.3");
});

test("--no-upgrade does not ask and says nothing, and both options are refused", async () => {
    const root = await appBehind();
    const { environment, questions } = person([true]);
    const { output } = await runCliWithoutNote(
        ["add", "e", "--no-upgrade"],
        environment,
        root,
    );
    assert.equal(output, "Added e\n");
    assert.deepEqual(questions, []);

    const both = await runCliWithoutNote(
        ["add", "e", "--upgrade", "--no-upgrade"],
        environment,
        root,
    );
    assert.deepEqual(both, {
        code: 1,
        output: "Give --upgrade or --no-upgrade, not both.\n",
    });
});

test("--upgrade needs no answer, and keeps what the user edited", async () => {
    const root = await appBehind();
    const { environment } = person();
    const { output } = await runCli(
        ["add", "e", "--upgrade", "--json"],
        environment,
        root,
    );
    const result = JSON.parse(output);

    assert.deepEqual(result.upgraded, { from: "1.2.3", to: "1.5.0" });
    assert.deepEqual(result.updated, ["a", "c", "d"]);
    assert.deepEqual(result.added, ["e"]);
    assert.deepEqual(result.kept, [{ name: "b", state: "edited-behind" }]);
    assert.equal(versionsIn(root)["b"], "1.2.3+");
});

test("a dry run of an upgrade shows the plan and changes nothing", async () => {
    const root = await appBehind();
    const before = versionsIn(root);
    const { environment, questions, installs } = person([true]);
    const { output } = await runCliWithoutNote(
        ["add", "e", "--upgrade", "--dry-run"],
        environment,
        root,
    );

    assert.match(
        output,
        /^Would upgrade linen-ui 1\.2\.3 to 1\.5\.0\nWould update a\nWould update c\nWould update d\nWould add e\nKept b/,
    );
    assert.deepEqual([questions, installs], [[], []]);
    assert.deepEqual(versionsIn(root), before);

    // Without --upgrade it is a dry run of the installed version, with a note.
    const plain = await runCliWithoutNote(
        ["add", "e", "--dry-run"],
        environment,
        root,
    );
    assert.match(plain.output, /^Would add e\nNote: linen-ui 1\.5\.0 is/);
    assert.deepEqual(questions, []);
});

test("a new major is only a note, and the newest of the own major is offered", async () => {
    const root = await appBehind({ 1: "1.2.3", 2: "2.0.0" });
    const { environment, questions } = person([true]);
    const { output } = await runCliWithoutNote(["add", "e"], environment, root);

    assert.deepEqual(questions, []);
    assert.equal(
        output,
        "Added e\nNote: linen-ui 2.0.0 is a new major version. It can have breaking changes, so read its changelog before you install it.\n",
    );
});

test("a registry that does not name its versions stops nothing", async () => {
    for (const newest of [
        {},
        { 1: "latest" },
        { 1: "1.5.0 && echo" },
        { 1: "2.0.0" },
        { 1: "1.1.0" },
    ]) {
        const root = await appBehind(newest);
        const { environment, questions } = person([true]);
        const { output } = await runCliWithoutNote(
            ["add", "e"],
            environment,
            root,
        );
        assert.equal(output, "Added e\n", JSON.stringify(newest));
        assert.deepEqual(questions, []);
    }

    const offline = await newestVersions({
        address: "https://registry.example",
        fetcher: () => Promise.reject(new TypeError("offline")),
    });
    assert.equal(offline.size, 0);
});

test("an install that fails or does not reach the app changes no Component", async () => {
    for (const [status, problem] of /** @type {const} */ ([
        [1, /failed\. Run it yourself/],
        [0, /was installed, but the app still finds 1\.2\.3/],
    ])) {
        const root = await appBehind();
        const before = versionsIn(root);
        const { code, output } = await runCli(
            ["add", "e", "--upgrade"],
            testEnvironment(() => ({ status })),
            root,
        );
        assert.equal(code, 1);
        assert.match(output, problem);
        assert.deepEqual(versionsIn(root), before);
    }
});

test("a run that stops after the upgrade says that the package is upgraded", async () => {
    const root = await appBehind();
    const { environment } = person([true, false]);
    const { code, output } = await runCliWithoutNote(
        ["add", "nope"],
        environment,
        root,
    );

    assert.equal(code, 1);
    assert.match(
        output,
        /"nope" is not a Component of version 1\.5\.0\.[^\n]*\nlinen-ui was upgraded from 1\.2\.3 to 1\.5\.0 before it stopped\.\n/,
    );
});

test("with a shared package, the app that names linen-ui is upgraded too", async () => {
    const shared = await appBehind();
    const config = JSON.parse(read(shared, "linen.config.json"));
    writeFileSync(
        path.join(shared, "linen.config.json"),
        JSON.stringify({ ...config, framework: "package" }),
    );
    const app = appWithRegistry([]);
    writeFileSync(
        path.join(app, "linen.config.json"),
        JSON.stringify({
            ...JSON.parse(read(app, "linen.config.json")),
            shared: path.relative(app, shared).replaceAll("\\", "/"),
        }),
    );

    const first = person();
    await runCli(["update", "--upgrade"], first.environment, app);
    assert.equal(first.installs.length, 1);

    installLibrary(shared, "1.2.3");
    editManifest(app, (manifest) => {
        manifest.dependencies = { "linen-ui": "1.2.3" };
    });
    const second = person();
    const { output } = await runCli(
        ["update", "--upgrade"],
        second.environment,
        app,
    );
    assert.equal(second.installs.length, 2);
    assert.match(
        output,
        /Other apps that use the shared package \S+ need linen-ui 1\.5\.0 too\./,
    );
});

test("only a yes at the terminal is one", async () => {
    for (const [typed, answer] of /** @type {const} */ ([
        ["y\n", true],
        ["YES\n", true],
        ["\n", false],
        ["no\n", false],
        ["yellow\n", false],
        ["", false],
    ])) {
        const input = new PassThrough();
        const asked = askAtTerminal("Upgrade?", /** @type {any} */ (input));
        input.end(typed);
        assert.equal(await asked, answer, JSON.stringify(typed));
    }
});

test("an AI tool passes the yes of the user on", async () => {
    /** @type {(readonly string[])[]} */
    const runs = [];
    const answer = createAnswer({
        version: "1.2.3",
        run: async (argv) => {
            runs.push(argv);

            return { code: 0, output: "{}" };
        },
    });
    for (const upgrade of [true, "yes"]) {
        await answer({
            jsonrpc: "2.0",
            id: 1,
            method: "tools/call",
            params: {
                name: "add_components",
                arguments: { names: ["button"], upgrade },
            },
        });
    }

    assert.deepEqual(runs, [["add", "--json", "--upgrade", "--", "button"]]);
});
