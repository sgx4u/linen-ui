import assert from "node:assert/strict";
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { copyCli, copyTheme, shipsWithCommand } from "./copy-files.mjs";

test("a module ships, and a test or a test helper does not", () => {
    assert.equal(shipsWithCommand("cli.mjs"), true);
    assert.equal(shipsWithCommand("init.test.mjs"), false);
    assert.equal(shipsWithCommand("testing.mjs"), false);
    assert.equal(shipsWithCommand("notes.md"), false);
});

test("the command is copied into dist/cli, replacing what was there", (context) => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-copy-cli-"));
    context.after(() => rmSync(root, { recursive: true, force: true }));
    const library = path.join(root, "linen-ui");
    const cli = path.join(root, "ui-cli");
    mkdirSync(path.join(library, "dist", "cli"), { recursive: true });
    mkdirSync(path.join(cli, "src"), { recursive: true });
    writeFileSync(path.join(library, "dist", "cli", "old.mjs"), "");
    for (const file of [
        "cli.mjs",
        "init.mjs",
        "init.test.mjs",
        "testing.mjs",
    ]) {
        writeFileSync(path.join(cli, "src", file), "");
    }

    assert.deepEqual(copyCli(library, cli), ["cli.mjs", "init.mjs"]);
    assert.deepEqual(readdirSync(path.join(library, "dist", "cli")).sort(), [
        "cli.mjs",
        "init.mjs",
    ]);
    assert.equal(
        existsSync(path.join(library, "dist", "cli", "old.mjs")),
        false,
    );
});

test("the theme is copied into dist/styles, replacing what was there", (context) => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-copy-theme-"));
    context.after(() => rmSync(root, { recursive: true, force: true }));
    const library = path.join(root, "linen-ui");
    const core = path.join(root, "ui-core");
    mkdirSync(path.join(library, "dist", "styles"), { recursive: true });
    mkdirSync(path.join(core, "styles"), { recursive: true });
    writeFileSync(path.join(library, "dist", "styles", "old.css"), "");
    writeFileSync(path.join(core, "styles", "globals.css"), ":root {}");

    copyTheme(library, core);

    const styles = path.join(library, "dist", "styles");
    assert.deepEqual(readdirSync(styles), ["globals.css"]);
    assert.equal(
        readFileSync(path.join(styles, "globals.css"), "utf8"),
        ":root {}",
    );
});
