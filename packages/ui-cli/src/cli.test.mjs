import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import {
    chmodSync,
    cpSync,
    existsSync,
    mkdirSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import test from "node:test";
import { add } from "./add.mjs";
import { packageEnvironment, runCli, runInstalled } from "./cli.mjs";
import { registryAddress, registryNote } from "./config.mjs";
import { describeFailure } from "./failure.mjs";
import {
    appWithRegistry,
    editManifest,
    fakeRunner,
    fixtureApp,
    installLibrary,
    read,
    registryComponent,
    shippedPackageFolder,
    temporaryFolder,
    testEnvironment,
    testTheme,
} from "./testing.mjs";

const alpha = registryComponent("alpha");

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

test("init --json prints one JSON object and exits with zero", async () => {
    const root = fixtureApp("next");
    const outcome = await runCli(
        ["init", "--json", "--cwd", root],
        testEnvironment(fakeRunner().run),
    );
    const result = JSON.parse(outcome.output);

    assert.equal(outcome.code, 0);
    assert.equal(outcome.output.trim().split("\n").length, 1);
    assert.equal(result.ok, true);
    assert.equal(result.command, "init");
    assert.equal(result.config.alias, "@/components/ui");
});

test("init prints what it did, and that nothing changed the second time", async () => {
    const root = fixtureApp("next");
    const first = await runCli(
        ["init"],
        testEnvironment(fakeRunner().run),
        root,
    );

    assert.equal(first.code, 0);
    assert.equal(
        first.output,
        [
            "Installed linen-ui@1.2.3",
            "Wrote src/app/globals.css",
            "Wrote linen.config.json",
            "Components go in src/components/ui, imported as @/components/ui.",
            "",
        ].join("\n"),
    );

    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.2.3";
    });
    installLibrary(root, "1.2.3");
    const second = await runCli(
        ["init"],
        testEnvironment(fakeRunner().run),
        root,
    );
    assert.equal(
        second.output,
        [
            "Kept src/app/globals.css",
            "Kept linen.config.json",
            "Nothing changed: this app is already set up.",
            "",
        ].join("\n"),
    );

    // Only the library is put back, which is a change.
    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.0.0";
    });
    const third = await run(root, ["init"]);
    assert.match(third.output, /^Installed linen-ui@1\.2\.3\n/);
    assert.doesNotMatch(third.output, /Nothing changed/);
});

test("flags reach init, relative to the folder the command started in", async () => {
    const root = fixtureApp("next");
    const outcome = await runCli(
        [
            "init",
            "--json",
            "--cwd",
            ".",
            "--components",
            "src/ui",
            "--alias",
            "@/ui",
            "--css",
            "src/app/globals.css",
        ],
        testEnvironment(fakeRunner().run),
        root,
    );
    const { config } = JSON.parse(outcome.output);

    assert.equal(config.components, "src/ui");
    assert.equal(config.alias, "@/ui");
});

test("a failure is one sentence a line, or one JSON object, with a code that is not zero", async () => {
    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        delete manifest.dependencies.next;
    });

    const text = await runCli(["init"], testEnvironment(), root);
    assert.equal(text.code, 1);
    assert.match(text.output, /^This app lists neither next nor vite\./);

    const json = await runCli(["init", "--json"], testEnvironment(), root);
    assert.equal(json.code, 1);
    assert.deepEqual(Object.keys(JSON.parse(json.output)), ["ok", "problems"]);
});

test("help, version, an unknown command and an unknown option", async () => {
    const environment = testEnvironment();

    assert.equal((await runCli(["--version"], environment)).output, "1.2.3\n");
    assert.match(
        (await runCli(["--help"], environment)).output,
        /^Usage: npx linen-ui/,
    );
    assert.equal((await runCli(["--help"], environment)).code, 0);
    assert.equal((await runCli(["init", "--help"], environment)).code, 0);
    assert.equal((await runCli([], environment)).code, 1);
    assert.match((await runCli([], environment)).output, /^Usage:/);

    const unknown = await runCli(["explode"], environment);
    assert.equal(unknown.code, 1);
    assert.equal(
        unknown.output,
        '"explode" is not a command. Run with --help to see the commands.\n',
    );

    // The name of something every object has is no command either.
    assert.match(
        (await runCli(["constructor"], environment)).output,
        /^"constructor" is not a command\./,
    );
    assert.deepEqual(
        JSON.parse((await runCli(["--json"], environment)).output).problems,
        ["No command was given. Run with --help to see the commands."],
    );

    const option = await runCli(["init", "--nope", "--json"], environment);
    assert.equal(option.code, 1);
    assert.match(JSON.parse(option.output).problems[0], /--nope/);

    assert.match(
        (await runCli(["init", "button"], environment)).output,
        /init takes no name, but got "button"\./,
    );
});

test("the command runs as a program from the place it ships in", async () => {
    // dist/cli/ of a package: package.json is two folders up, the theme in dist/styles/.
    const packageRoot = shippedPackageFolder("cli-package");
    const cliDirectory = path.join(packageRoot, "dist", "cli");
    mkdirSync(cliDirectory, { recursive: true });
    for (const file of [
        "add.mjs",
        "cli.mjs",
        "commands.mjs",
        "config.mjs",
        "failure.mjs",
        "generated.mjs",
        "init.mjs",
        "library.mjs",
        "mcp.mjs",
        "palette.mjs",
        "package-manager.mjs",
        "project.mjs",
        "registry.mjs",
        "status.mjs",
        "theme-command.mjs",
        "theme.mjs",
        "upgrade.mjs",
    ]) {
        cpSync(
            path.join(import.meta.dirname, file),
            path.join(cliDirectory, file),
        );
    }
    writeFileSync(
        path.join(packageRoot, "package.json"),
        JSON.stringify({ name: "linen-ui", version: "9.8.7" }),
    );
    mkdirSync(path.join(packageRoot, "dist", "styles"));
    writeFileSync(
        path.join(packageRoot, "dist", "styles", "globals.css"),
        testTheme,
    );

    assert.deepEqual(packageEnvironment(cliDirectory), {
        version: "9.8.7",
        themeCss: testTheme,
    });

    const started = spawnSync(
        process.execPath,
        [path.join(cliDirectory, "cli.mjs"), "--version"],
        { encoding: "utf8" },
    );
    assert.equal(started.stdout, "9.8.7\n");
    assert.equal(started.status, 0);

    const app = fixtureApp("next");
    editManifest(app, (manifest) => {
        manifest.dependencies["linen-ui"] = "9.8.7";
    });
    installLibrary(app, "9.8.7");
    const ran = spawnSync(
        process.execPath,
        [path.join(cliDirectory, "cli.mjs"), "init", "--json"],
        { encoding: "utf8", cwd: app },
    );
    assert.equal(ran.status, 0);
    assert.equal(JSON.parse(ran.stdout).ok, true);
    assert.ok(read(app, "src/app/globals.css").includes(testTheme));

    const failed = spawnSync(
        process.execPath,
        [path.join(cliDirectory, "cli.mjs"), "nope"],
        { encoding: "utf8" },
    );
    assert.equal(failed.status, 1);

    /** Runs the server with an input that is empty, which ends it. */
    const serve = (/** @type {string[]} */ ...argv) => {
        const { status, stdout } = spawnSync(
            process.execPath,
            [path.join(cliDirectory, "cli.mjs"), ...argv],
            { encoding: "utf8", input: "" },
        );

        return { status, stdout };
    };
    for (const argv of [
        ["mcp"],
        ["mcp", `--cwd=${app}`],
        ["mcp", "--cwd", app],
        ["--cwd", app, "mcp"],
        [`--cwd=${app}`, "mcp"],
    ]) {
        assert.deepEqual(
            serve(...argv),
            { status: 0, stdout: "" },
            argv.join(" "),
        );
    }
    for (const argv of [
        ["mcp", "button"],
        ["--cwd", app, "mcp", "--json"],
        ["mcp", "--cwd"],
    ]) {
        assert.equal(serve(...argv).status, 1, argv.join(" "));
    }
});

test("a command takes only its own options, and says which one it refused", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });

    for (const [argv, command, option] of /** @type {const} */ ([
        [["list", "--overwrite"], "list", "overwrite"],
        [["diff", "--force"], "diff", "force"],
        [["doctor", "--alias", "x"], "doctor", "alias"],
        [["add", "alpha", "--force"], "add", "force"],
        [["update", "--css", "x.css"], "update", "css"],
        [["remove", "alpha", "--css", "x.css"], "remove", "css"],
        [["init", "--dry-run"], "init", "dry-run"],
        [["init", "--overwrite"], "init", "overwrite"],
    ])) {
        const text = await run(root, argv);
        assert.equal(text.code, 1, argv.join(" "));
        assert.match(
            text.output,
            new RegExp(`^${command} does not take --${option}\\.`),
        );

        const json = await run(root, [...argv, "--json"]);
        assert.equal(json.code, 1);
        assert.equal(json.output.trim().split("\n").length, 1);
        assert.match(JSON.parse(json.output).problems[0], /does not take --/);
    }

    // Nothing was removed or changed by the refused commands.
    assert.equal(existsSync(path.join(root, "src/components/ui/alpha")), true);
    assert.equal(
        Object.keys(JSON.parse(read(root, "linen.config.json")).installed)
            .length,
        1,
    );
});

test("--help, --version, -h and -v print one JSON object with --json", async () => {
    const environment = testEnvironment();

    for (const argv of [
        ["--help", "--json"],
        ["-h", "--json"],
        ["init", "--help", "--json"],
    ]) {
        const outcome = await runCli(argv, environment);
        const object = JSON.parse(outcome.output);
        assert.equal(outcome.code, 0);
        assert.equal(outcome.output.trim().split("\n").length, 1);
        assert.equal(object.ok, true);
        assert.match(object.help, /^Usage: npx linen-ui/);
    }
    for (const argv of [
        ["--version", "--json"],
        ["-v", "--json"],
    ]) {
        const outcome = await runCli(argv, environment);
        assert.deepEqual(JSON.parse(outcome.output), {
            ok: true,
            command: "version",
            version: "1.2.3",
        });
    }

    const none = await runCli(["--json"], environment);
    assert.equal(none.code, 1);
    assert.equal(JSON.parse(none.output).ok, false);

    // Without --json they stay plain text, with the short names too.
    assert.equal((await runCli(["-v"], environment)).output, "1.2.3\n");
    assert.match((await runCli(["-h"], environment)).output, /^Usage:/);
    // A bad option still answers in JSON when it was asked for.
    assert.equal(
        JSON.parse((await runCli(["--nope", "--json"], environment)).output).ok,
        false,
    );
});

test("a file system failure is one sentence, or one JSON object, and the record is not rewritten", async () => {
    const root = appWithRegistry([alpha]);
    await add({ root, names: ["alpha"], flags: {}, environment: {} });
    // The Component path now points at a file.
    const config = JSON.parse(read(root, "linen.config.json"));
    writeFileSync(path.join(root, "afile"), "x");
    config.components = "afile";
    writeFileSync(path.join(root, "linen.config.json"), JSON.stringify(config));
    const before = read(root, "linen.config.json");

    const json = await run(root, ["add", "alpha", "--json"]);
    assert.equal(json.code, 1);
    assert.equal(json.output.trim().split("\n").length, 1);
    assert.match(
        JSON.parse(json.output).problems[0],
        /^A file or folder could not be read or changed \(.*afile/,
    );
    assert.equal(read(root, "linen.config.json"), before);

    const text = await run(root, ["add", "alpha"]);
    assert.equal(text.code, 1);
    assert.match(text.output, /^A file or folder could not be read or changed/);

    // Any other failure on the way is caught too: here the theme cannot be written.
    const app = fixtureApp("next");
    chmodSync(path.join(app, "src/app/globals.css"), 0o444);
    const init = await run(app, ["init", "--json"]);
    assert.equal(init.code, 1);
    assert.equal(init.output.trim().split("\n").length, 1);
    assert.match(
        JSON.parse(init.output).problems[0],
        /^A file or folder could not be read or changed \(/,
    );
    assert.equal(existsSync(path.join(app, "linen.config.json")), false);

    assert.equal(
        describeFailure(
            Object.assign(new Error("x"), { code: "EPERM", path: "/a" }),
        ),
        "A file or folder could not be read or changed (EPERM at /a).",
    );
    assert.equal(
        describeFailure(new Error("It broke.")),
        "The command stopped: It broke.",
    );
});

test("a bad config is named once", async () => {
    const root = appWithRegistry([alpha]);
    writeFileSync(path.join(root, "linen.config.json"), "[]");

    const outcome = await run(root, ["list"]);
    assert.equal(outcome.output, "linen.config.json must hold an object.\n");

    writeFileSync(path.join(root, "linen.config.json"), '{"framework":"x"}');
    assert.match(
        (await run(root, ["list"])).output,
        /^linen\.config\.json: framework/,
    );
});

test("a package whose own files cannot be read is one sentence, not a stack trace", async () => {
    const empty = temporaryFolder("broken");

    assert.deepEqual(await runInstalled(["list"], empty), {
        code: 1,
        output: "The files of linen-ui could not be read. Install the package again.\n",
    });
});

test("a registry that is not the official one is named on every run that reads it", async () => {
    const root = appWithRegistry([alpha]);
    const registry = JSON.parse(read(root, "linen.config.json")).registry;
    const note = `Components come from ${registry}, which linen.config.json names, and not from the official registry https://registry.linen-ui.com.`;

    const text = await run(root, ["list"]);
    assert.equal(text.output, `alpha\nNote: ${note}\n`);

    const json = await run(root, ["add", "alpha", "--json"]);
    assert.deepEqual(JSON.parse(json.output).notes, [note]);

    // A failure names it too, as a line or beside the problems.
    const failedText = await run(root, ["add", "nothing"]);
    assert.equal(failedText.code, 1);
    assert.ok(failedText.output.endsWith(`Note: ${note}\n`));
    const failedJson = JSON.parse(
        (await run(root, ["add", "nothing", "--json"])).output,
    );
    assert.deepEqual(failedJson.notes, [note]);
    assert.ok(!failedJson.problems.some((line) => line.startsWith("Note:")));

    // `remove` reads no registry, and the official one needs no note.
    assert.ok(!(await run(root, ["remove", "alpha"])).output.includes("Note:"));
    assert.equal(registryNote(root), note);
    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({
            ...JSON.parse(read(root, "linen.config.json")),
            registry: `${registryAddress}/`,
        }),
    );
    assert.equal(registryNote(root), undefined);
    assert.equal(registryNote(path.join(root, "nowhere")), undefined);
});

test("runInstalled answers a damaged install with one JSON object under --json", async () => {
    const empty = temporaryFolder("broken");
    const problem = "The files of linen-ui could not be read. Install the package again.";

    const outcome = await runInstalled(["list", "--json"], empty);
    assert.equal(outcome.code, 1);
    assert.equal(outcome.output.endsWith("\n"), true);
    assert.equal(outcome.output.trim().split("\n").length, 1);
    assert.deepEqual(JSON.parse(outcome.output), {
        ok: false,
        problems: [problem],
    });
});

test("a parser error keeps only its first line, as text and as JSON", async () => {
    const root = appWithRegistry([alpha]);
    const first = "Option '--cwd' argument is ambiguous.";

    const text = await run(root, ["add", "--cwd", "--json"]);
    assert.equal(text.code, 1);
    // `--json` is in the arguments, so the answer is one object.
    const parsed = JSON.parse(text.output);
    assert.deepEqual(parsed.problems, [
        `${first} Run with --help to see the options.`,
    ]);
    assert.equal(text.output.trim().split("\n").length, 1);

    const plain = await run(root, ["add", "--cwd", "-x"]);
    assert.equal(plain.code, 1);
    assert.equal(
        plain.output,
        `${first} Run with --help to see the options.\n`,
    );
});

test("a parser error ends in a full stop before the advice", async () => {
    assert.match(
        (await runCli(["init", "--cwd"], testEnvironment())).output,
        /argument missing\. Run with --help/,
    );
});

test("a reader that closes the pipe early ends the program without a stack trace", async () => {
    // A long file, so the text does not fit in the pipe at once.
    const long = registryComponent("long", {
        typescript: [
            { path: "long.tsx", text: "export const long = 1;\n" },
            {
                path: "long-definition.ts",
                text: "export const longDefinition = {};\n".repeat(100_000),
            },
        ],
    });
    const root = appWithRegistry([long]);
    await add({ root, names: ["long"], flags: {}, environment: {} });
    writeFileSync(
        path.join(root, "src/components/ui/long/long-definition.ts"),
        "",
    );

    // Where the program ships: a package with its theme.
    const cliDirectory = path.join(
        shippedPackageFolder("cli-pipe"),
        "dist",
        "cli",
    );
    cpSync(import.meta.dirname, cliDirectory, { recursive: true });
    mkdirSync(path.join(cliDirectory, "..", "styles"));
    writeFileSync(path.join(cliDirectory, "..", "styles", "globals.css"), "");
    writeFileSync(
        path.join(cliDirectory, "..", "..", "package.json"),
        '{ "version": "1.2.3" }',
    );

    const child = spawn(
        process.execPath,
        [path.join(cliDirectory, "cli.mjs"), "diff"],
        { cwd: root, stdio: ["ignore", "pipe", "pipe"] },
    );
    let errors = "";
    child.stderr.on("data", (chunk) => (errors += chunk));
    child.stdout.once("data", () => child.stdout.destroy());
    const [code] = await once(child, "close");

    assert.equal(errors, "");
    assert.equal(code, 0);
});

test("a folder that is not there is named, and not taken for an app without a setup", async () => {
    const root = temporaryFolder("bare");
    const folder = path.join(root, "nowhere");
    const output = `The folder ${folder} was not found. Check the path after --cwd.\n`;

    for (const name of ["init", "add", "doctor", "theme", "list"]) {
        assert.deepEqual(
            await runCli([name, "--cwd", "nowhere"], testEnvironment(), root),
            { code: 1, output },
        );
    }
    // The server for AI tools starts every command in the folder of its --cwd.
    assert.deepEqual(await runCli(["list"], testEnvironment(), folder), {
        code: 1,
        output,
    });
    // A file is no folder to work in.
    writeFileSync(folder, "");
    assert.equal(
        (await runCli(["list", "--cwd", folder], testEnvironment())).output,
        output,
    );
});
