import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
    copyFileSync,
    mkdirSync,
    mkdtempSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { findPackProblems, findPrivacyProblem } from "./check-pack.mjs";

test("a pack with tests, Markdown under src or an env file is rejected", () => {
    const files = [
        "LICENSE",
        "README.md",
        "dist/index.js",
        "dist/index.js.map",
        "src/a/a.ts",
        "src/a/a.test.ts",
        "src/a/a.md",
        "src/a/tests/inputs.ts",
        ".env",
        "config/.env.local",
    ];
    assert.deepEqual(findPackProblems(files, {}), [
        "includes src/a/a.test.ts, which is not publishable.",
        "includes src/a/a.md, which is not publishable.",
        "includes src/a/tests/inputs.ts, which is not publishable.",
        "includes .env, which is not publishable.",
        "includes config/.env.local, which is not publishable.",
    ]);
});

test("a pack without LICENSE is rejected", () => {
    assert.equal(findPackProblems(["dist/index.js"], {}).length, 1);
    assert.deepEqual(findPackProblems(["LICENSE", "dist/index.js"], {}), []);
});

test("a pack without a file that a condition of the exports names is rejected", () => {
    const exports = {
        ".": {
            "@sgx4u/source": "./src/index.ts",
            import: { types: "./dist/index.d.ts", default: "./dist/index.js" },
        },
        "./package.json": "./package.json",
    };
    const files = ["LICENSE", "package.json", "dist/index.js"];

    assert.deepEqual(findPackProblems(files, exports), [
        "has no src/index.ts, which the exports name.",
        "has no dist/index.d.ts, which the exports name.",
    ]);
    assert.deepEqual(
        findPackProblems(
            [...files, "src/index.ts", "dist/index.d.ts"],
            exports,
        ),
        [],
    );
});

test("a source folder of linen-ui that is not private is rejected", () => {
    assert.match(
        findPrivacyProblem({ name: "@linen-ui/react" }) ?? "",
        /must set "private": true/,
    );
    assert.equal(
        findPrivacyProblem({ name: "@linen-ui/cli", private: true }),
        undefined,
    );
    assert.equal(findPrivacyProblem({ name: "linen-ui" }), undefined);
});

test("the command names each package with a problem, and passes when there is none", (context) => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-check-pack-"));
    context.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(path.join(root, "scripts"));
    for (const name of ["check-pack.mjs", "pnpm-process.mjs"]) {
        copyFileSync(
            path.join(import.meta.dirname, name),
            path.join(root, "scripts", name),
        );
    }
    for (const [folder, manifest] of [
        ["linen-ui", { name: "linen-ui", private: true }],
        ["ui-react", { name: "@linen-ui/react" }],
        ["ui-cli", { name: "@linen-ui/cli", private: true }],
    ]) {
        const directory = path.join(root, "packages", folder);
        mkdirSync(directory, { recursive: true });
        writeFileSync(
            path.join(directory, "package.json"),
            JSON.stringify({ version: "1.0.0", ...manifest }),
        );
    }
    /** Runs the copied command. */
    const run = () =>
        spawnSync(
            process.execPath,
            [path.join(root, "scripts", "check-pack.mjs")],
            { cwd: root, encoding: "utf8" },
        );

    const both = run();
    assert.equal(both.status, 1, both.stderr);
    assert.match(both.stderr, /packages\/linen-ui pack has no LICENSE/);
    assert.match(both.stderr, /packages\/ui-react must set "private": true/);
    assert.doesNotMatch(both.stderr, /ui-cli pack/);

    // A source folder that is not private fails the command by itself.
    for (const folder of ["linen-ui", "ui-react"]) {
        writeFileSync(path.join(root, "packages", folder, "LICENSE"), "MIT");
    }
    const privacy = run();
    assert.equal(privacy.status, 1, privacy.stderr);
    assert.doesNotMatch(privacy.stderr, /has no LICENSE/);

    writeFileSync(
        path.join(root, "packages", "ui-react", "package.json"),
        '{"name":"@linen-ui/react","version":"1.0.0","private":true}',
    );
    const clean = run();
    assert.equal(clean.status, 0, clean.stderr);
});
