/**
 * Checks the branch and dist-tag names of a release line, and when a release
 * branch may publish.
 */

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
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
    findReleaseBranchProblem,
    followsProduction,
    parseReleaseBranch,
    toDistTag,
    toReleaseBranch,
} from "./release-line.mjs";

const script = fileURLToPath(new URL("release-line.mjs", import.meta.url));

/**
 * Runs the script.
 *
 * @param {string[]} commandArguments
 * @param {string} [scriptPath] A copy of the script in another repository.
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function run(commandArguments, scriptPath = script) {
    const result = spawnSync(
        process.execPath,
        [scriptPath, ...commandArguments],
        { encoding: "utf8" },
    );
    return {
        status: result.status,
        stdout: result.stdout.replaceAll("\r\n", "\n"),
        stderr: result.stderr,
    };
}

test("a release branch name gives its major", () => {
    assert.equal(parseReleaseBranch("release/v1"), 1);
    assert.equal(parseReleaseBranch("release/v12"), 12);
    for (const branch of [
        "production",
        "release",
        "release/1",
        "release/v1/extra",
        "release/ui/v1",
        "release/V1",
        "released/v1",
    ]) {
        assert.equal(parseReleaseBranch(branch), undefined, branch);
    }
});

test("a version names its release branch", () => {
    assert.equal(toReleaseBranch("1.4.2"), "release/v1");
    assert.equal(toReleaseBranch("12.0.0"), "release/v12");
    assert.throws(() => toReleaseBranch(""));
    assert.throws(() => toReleaseBranch("next"));
});

test("production publishes latest and a release branch publishes latest-v<major>", () => {
    assert.equal(toDistTag("production"), "latest");
    assert.equal(toDistTag("release/v1"), "latest-v1");
    assert.throws(() => toDistTag("develop"));
});

test("a release branch may not publish while production holds its major", () => {
    const branch = "release/v1";
    assert.match(
        findReleaseBranchProblem({
            branch,
            productionVersion: "1.4.2",
            changesetCount: 1,
        }) ?? "",
        /^release\/v1 follows production while 1\.x is the newest major\./,
    );
    for (const state of [
        { branch, productionVersion: "1.4.2", changesetCount: 0 },
        { branch, productionVersion: "2.0.0", changesetCount: 1 },
        { branch, productionVersion: undefined, changesetCount: 1 },
    ]) {
        assert.equal(findReleaseBranchProblem(state), undefined);
    }
    assert.match(
        findReleaseBranchProblem({
            branch: "release/ui/v1",
            productionVersion: "1.0.0",
            changesetCount: 0,
        }) ?? "",
        /is not named release/,
    );
});

test("a release branch follows production while production holds its major", () => {
    const branch = "release/v1";
    assert.equal(
        followsProduction({ branch, productionVersion: "1.4.2" }),
        true,
    );
    assert.equal(
        followsProduction({ branch, productionVersion: "2.0.0" }),
        false,
    );
    assert.equal(
        followsProduction({ branch, productionVersion: undefined }),
        false,
    );
    assert.equal(
        followsProduction({ branch: "production", productionVersion: "1.0.0" }),
        false,
    );
});

test("dist-tag prints the tag of a branch, and fails for another branch", () => {
    assert.deepEqual(run(["dist-tag", "release/v1"]), {
        status: 0,
        stdout: "latest-v1\n",
        stderr: "",
    });
    assert.equal(run(["dist-tag", "develop"]).status, 1);
    assert.equal(run(["unknown"]).status, 1);
});

test("branch and guard read the versions and the changesets of a repository", (context) => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-release-"));
    context.after(() => rmSync(root, { recursive: true, force: true }));
    const copy = path.join(root, "scripts", "release-line.mjs");
    mkdirSync(path.join(root, "scripts"));
    copyFileSync(script, copy);
    mkdirSync(path.join(root, ".changeset"));
    writeFileSync(path.join(root, ".changeset", "README.md"), "");
    mkdirSync(path.join(root, "packages", "linen-ui"), { recursive: true });
    writeFileSync(
        path.join(root, "packages", "linen-ui", "package.json"),
        '{"name":"linen-ui","version":"2.1.0"}',
    );
    for (const gitArguments of [
        ["init", "--quiet"],
        ["add", "."],
        [
            ...["-c", "user.name=test", "-c", "user.email=test@example.com"],
            ...["-c", "commit.gpgsign=false", "-c", "core.hooksPath=none"],
            ...["commit", "--quiet", "-m", "production"],
        ],
        ["update-ref", "refs/remotes/origin/production", "HEAD"],
    ]) {
        const git = spawnSync("git", gitArguments, {
            cwd: root,
            encoding: "utf8",
        });
        assert.equal(git.status, 0, git.stderr);
    }

    assert.equal(run(["branch"], copy).stdout, "release/v2\n");
    assert.equal(run(["guard", "release/v2"], copy).stdout, "follows\n");
    assert.equal(run(["guard", "release/v1"], copy).stdout, "fixes\n");

    writeFileSync(path.join(root, ".changeset", "brave-lion.md"), "");
    assert.equal(run(["guard", "release/v1"], copy).stdout, "fixes\n");
    const refused = run(["guard", "release/v2"], copy);
    assert.equal(refused.status, 1);
    assert.equal(refused.stdout, "");
    assert.match(refused.stderr, /^release\/v2 follows production/);
});
