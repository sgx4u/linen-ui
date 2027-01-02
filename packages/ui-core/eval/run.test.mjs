import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

/** A caller module that answers each call with the same script, or fails from the call `failsAt` on. */
const callerThat = (failsAt = Infinity) =>
    `data:text/javascript,${encodeURIComponent(`
        let calls = 0;
        export async function call() {
            calls += 1;
            if (calls >= ${String(failsAt)}) throw new Error("The model is busy.");
            return { text: "del n2", id: "a", input: 10, output: 1 };
        }
    `)}`;

/** Runs `run.mjs` with these options on a caller that costs nothing. */
const run = (options, caller = callerThat()) =>
    spawnSync(
        process.execPath,
        [
            path.join(import.meta.dirname, "run.mjs"),
            "--model",
            "none",
            "--caller",
            caller,
            ...options,
        ],
        { encoding: "utf8" },
    );

test("an option that would measure something else stops the run before a call", () => {
    for (const [options, message] of [
        [["--only", "O01,A1"], 'No request or page is named "A1".'],
        [["--rounds", "three"], "--rounds is a whole number of 1 or more."],
        [["--jobs", "0"], "--jobs is a whole number of 1 or more."],
        [["--chain", "--only", "O01"], "No request is left to run."],
    ]) {
        const { status, stdout, stderr } = run(options);
        assert.equal(status, 1, options.join(" "));
        assert.ok(stderr.includes(message), stderr);
        assert.equal(stdout, "");
    }
});

test("each chosen request runs once a round", () => {
    const { status, stdout } = run(["--only", "O01,O02", "--rounds", "2"]);
    assert.equal(status, 0);
    assert.match(stdout, / of 4 right, /);
});

test("a failed call keeps the results before it", (t) => {
    const folder = mkdtempSync(path.join(tmpdir(), "linen-eval-"));
    t.after(() => rmSync(folder, { recursive: true, force: true }));
    const out = path.join(folder, "result.json");
    for (const mode of [[], ["--chain"]]) {
        const { status, stderr } = run(
            [
                ...["--only", "ops", "--rounds", "1", "--jobs", "1"],
                ...["--out", out],
                ...mode,
            ],
            callerThat(6),
        );
        assert.equal(status, 1);
        assert.ok(stderr.includes("The model is busy."), stderr);
        assert.ok(JSON.parse(readFileSync(out, "utf8")).length > 0, mode[0]);
    }
});
