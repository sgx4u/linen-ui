import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import {
    addCommand,
    detectPackageManager,
    installPackages,
} from "./package-manager.mjs";
import { temporaryFolder, fakeRunner } from "./testing.mjs";

test("the package manager is the one whose lockfile is nearest", async () => {
    /** @type {[string, string][]} */
    const cases = [
        ["pnpm-lock.yaml", "pnpm"],
        ["yarn.lock", "yarn"],
        ["bun.lock", "bun"],
        ["bun.lockb", "bun"],
        ["package-lock.json", "npm"],
    ];

    for (const [file, manager] of cases) {
        const root = temporaryFolder("cli-lock");
        const app = path.join(root, "apps", "web");
        mkdirSync(app, { recursive: true });
        writeFileSync(path.join(root, file), "");

        assert.equal(detectPackageManager(app), manager);

        // A nearer one wins.
        writeFileSync(path.join(root, "apps", "pnpm-lock.yaml"), "");
        assert.equal(detectPackageManager(app), "pnpm");
    }
});

test("a package is added at an exact version, and anything else is refused before it runs", async () => {
    const packages = [{ name: "@scope/name", version: "1.2.3-beta.1" }];

    assert.deepEqual(addCommand("npm", packages), {
        file: "npm",
        args: ["install", "--save-exact", "@scope/name@1.2.3-beta.1"],
    });
    assert.deepEqual(addCommand("yarn", packages).args.slice(0, 2), [
        "add",
        "--exact",
    ]);
    assert.deepEqual(addCommand("bun", packages).args.slice(0, 2), [
        "add",
        "--exact",
    ]);

    for (const bad of [
        { name: "react && calc", version: "1.0.0" },
        { name: "react", version: "^1.0.0" },
        { name: "react", version: "1.0.0 & calc" },
        { name: "../react", version: "1.0.0" },
        { name: "React", version: "1.0.0" },
    ]) {
        const runner = fakeRunner();
        assert.throws(
            () =>
                installPackages({
                    root: import.meta.dirname,
                    packages: [bad],
                    run: runner.run,
                }),
            /is not a package name with an exact version/,
        );
        assert.deepEqual(runner.calls, []);
    }

    assert.throws(
        () =>
            installPackages({
                root: import.meta.dirname,
                packages,
                run: () => ({ status: null, error: new Error("ENOENT") }),
            }),
        /failed\. Run it yourself/,
    );
});

test("the package manager is read from the packageManager field when there is no lockfile", () => {
    const base = temporaryFolder("cli-pm");
    const workspace = path.join(base, "ws");
    const app = path.join(workspace, "apps", "web");
    mkdirSync(app, { recursive: true });
    writeFileSync(path.join(app, "package.json"), "{}");
    assert.equal(detectPackageManager(app), "npm");

    // The root of the workspace names it.
    writeFileSync(
        path.join(workspace, "package.json"),
        JSON.stringify({ packageManager: "yarn@4.1.0" }),
    );
    assert.equal(detectPackageManager(app), "yarn");

    // The nearest package.json that names one wins.
    writeFileSync(
        path.join(app, "package.json"),
        JSON.stringify({ packageManager: "pnpm@9.1.0+sha1.abc" }),
    );
    assert.equal(detectPackageManager(app), "pnpm");

    // A manager the command does not know is skipped.
    writeFileSync(
        path.join(app, "package.json"),
        JSON.stringify({ packageManager: "deno@2.0.0" }),
    );
    assert.equal(detectPackageManager(app), "yarn");

    // A lockfile still wins over the field.
    writeFileSync(path.join(app, "package-lock.json"), "{}");
    writeFileSync(
        path.join(app, "package.json"),
        JSON.stringify({ packageManager: "pnpm@9.1.0" }),
    );
    assert.equal(detectPackageManager(app), "npm");
    assert.equal(
        readFileSync(path.join(app, "package-lock.json"), "utf8"),
        "{}",
    );
});

test("what a package manager prints goes to standard error, and its exit status comes back", () => {
    const module = pathToFileURL(
        path.join(import.meta.dirname, "package-manager.mjs"),
    );
    const ran = spawnSync(
        process.execPath,
        [
            "--input-type=module",
            "--eval",
            `import { runInherit } from "${module.href}";
console.log(runInherit("npm", ["--version"], ".").status, runInherit("npm", ["no-such-command"], ".").status);`,
        ],
        { encoding: "utf8" },
    );

    assert.equal(ran.stdout, "0 1\n");
    assert.match(ran.stderr, /^\d+\.\d+\.\d+/m);
});
