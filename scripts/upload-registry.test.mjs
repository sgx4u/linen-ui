import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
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
import {
    nameNewest,
    plannedUploads,
    publishRegistry,
    readPublicVersion,
    signRequest,
    withVersion,
} from "./upload-registry.mjs";

const environment = {
    CLOUDFLARE_ACCOUNT_ID: "account-id",
    CLOUDFLARE_API_TOKEN: "secret-token-value",
};
const bucketHost = "account-id.r2.cloudflarestorage.com";
const schemaNames = ["registry.schema.json", "linen-config.schema.json"];

/**
 * A repository folder with a built registry of version 1.4.2, which is gone
 * after the test.
 *
 * @param {import("node:test").TestContext} context
 * @returns {string}
 */
function repositoryWithRegistry(context) {
    const root = mkdtempSync(path.join(tmpdir(), "linen-upload-"));
    context.after(() => rmSync(root, { recursive: true }));
    const folder = path.join(root, "registry", "1.4.2");
    mkdirSync(folder, { recursive: true });
    mkdirSync(path.join(root, "packages", "ui-cli"), { recursive: true });
    for (const name of ["index", "button", "table"]) {
        writeFileSync(path.join(folder, `${name}.json`), `{"${name}":1}`);
    }
    writeFileSync(path.join(folder, "notes.txt"), "not uploaded");
    for (const name of schemaNames) {
        writeFileSync(path.join(root, "packages", "ui-cli", name), "{}");
    }

    return root;
}

/**
 * A stand-in for `fetch` in front of a bucket that keeps its files, an npm
 * that has `onNpm`, and a Cloudflare that knows the token. Any other address
 * fails, as the public one of the registry does for GitHub.
 *
 * @param {object} [given]
 * @param {Record<string, string>} [given.files] What the bucket holds.
 * @param {string[]} [given.onNpm] The versions on npm.
 * @param {(method: string, key: string) => number | undefined} [given.refuse] A status to answer with instead. 0 is a network error.
 */
function fakeCloud({ files = {}, onNpm = [], refuse } = {}) {
    const stored = new Map(Object.entries(files));
    /** @type {string[]} */
    const sent = [];
    /** @type {{ url: string, method: string, headers: Record<string, string> }[]} */
    const requests = [];
    /** @param {number} status @param {string} [body] */
    const answer = (status, body = "") => new Response(body, { status });

    const fetcher = /** @type {typeof fetch} */ (
        async (address, options) => {
            const url = new URL(String(address));
            const method = options?.method ?? "GET";
            const headers = /** @type {Record<string, string>} */ (
                options?.headers ?? {}
            );
            requests.push({ url: url.href, method, headers });
            if (url.hostname === "registry.npmjs.org") {
                const version = url.pathname.replace("/linen-ui/", "");
                return answer(onNpm.includes(version) ? 200 : 404);
            }
            const key =
                url.hostname === bucketHost
                    ? url.pathname.replace(/^\/linen-ui\/?/, "")
                    : "token";
            const refused = refuse?.(method, key);
            if (refused === 0) throw new TypeError("fetch failed");
            if (refused !== undefined) return answer(refused);
            if (url.hostname === "api.cloudflare.com") {
                return answer(200, '{"result":{"id":"token-id"}}');
            }
            assert.equal(url.hostname, bucketHost);
            if (method === "PUT") {
                stored.set(key, String(options?.body));
                sent.push(key);
                return answer(200);
            }
            if (key !== "") {
                const text = stored.get(key);
                return text === undefined ? answer(404) : answer(200, text);
            }
            const prefix = url.searchParams.get("prefix") ?? "";
            const entries = [...stored]
                .filter(([name]) => name.startsWith(prefix))
                .map(
                    ([name, text]) =>
                        `<Contents><Key>${name}</Key><ETag>&quot;${createHash("md5").update(text).digest("hex")}&quot;</ETag></Contents>`,
                );

            return answer(
                200,
                `<ListBucketResult><IsTruncated>false</IsTruncated>${entries.join("")}</ListBucketResult>`,
            );
        }
    );

    return { fetcher, stored, sent, requests };
}

/**
 * What both runs are called with, for version 1.4.2.
 *
 * @param {string} repositoryRoot
 * @param {ReturnType<typeof fakeCloud>} cloud
 */
function inputOf(repositoryRoot, { fetcher }) {
    /** @type {string[]} */
    const lines = [];

    return {
        repositoryRoot,
        version: "1.4.2",
        dryRun: false,
        environment,
        fetcher,
        log: (/** @type {string} */ line) => void lines.push(line),
        lines,
    };
}

const built = {
    "1.4.2/button.json": '{"button":1}',
    "1.4.2/index.json": '{"index":1}',
    "1.4.2/table.json": '{"table":1}',
};

test("a new version is uploaded and then found complete", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud();
    const input = inputOf(root, cloud);
    await publishRegistry(input);

    assert.deepEqual(Object.fromEntries(cloud.stored), built);
    assert.equal(input.lines.at(-1), "The bucket has all 3 files of 1.4.2.");
});

test("a version that is already there is checked, and nothing is sent", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud({ files: built, onNpm: ["1.4.2"] });
    await publishRegistry(inputOf(root, cloud));

    assert.deepEqual(cloud.sent, []);
});

test("only the files that are missing are sent, also for a version on npm", async (context) => {
    const root = repositoryWithRegistry(context);
    const { "1.4.2/table.json": _, ...files } = built;
    const cloud = fakeCloud({ files, onNpm: ["1.4.2"] });
    await publishRegistry(inputOf(root, cloud));

    assert.deepEqual(cloud.sent, ["1.4.2/table.json"]);
});

test("another file is replaced before the version is on npm, and never after", async (context) => {
    const root = repositoryWithRegistry(context);
    const files = { ...built, "1.4.2/button.json": '{"old":1}' };

    const before = fakeCloud({ files });
    await publishRegistry(inputOf(root, before));
    assert.deepEqual(before.sent, ["1.4.2/button.json"]);

    const after = fakeCloud({ files, onNpm: ["1.4.2"] });
    await assert.rejects(
        publishRegistry(inputOf(root, after)),
        /1\.4\.2 is on npm, and the bucket has other files for it: 1\.4\.2\/button\.json\./,
    );
    assert.deepEqual(after.sent, []);
});

test("a bucket that does not keep a file fails the run", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud();
    const { fetcher } = cloud;
    cloud.fetcher = /** @type {typeof fetch} */ (
        async (address, options) => {
            const response = await fetcher(address, options);
            cloud.stored.delete("1.4.2/table.json");
            return response;
        }
    );
    await assert.rejects(
        publishRegistry(inputOf(root, cloud)),
        /does not have the right files for 1\.4\.2: 1\.4\.2\/table\.json\./,
    );
});

test("a refusal of the token, the list or an upload fails the run", async (context) => {
    const root = repositoryWithRegistry(context);
    for (const [refusedMethod, refusedKey, message] of [
        ["GET", "token", /401 for the token/],
        ["GET", "", /401 for the files of the bucket linen-ui/],
        ["PUT", "1.4.2/index.json", /401 for 1\.4\.2\/index\.json/],
    ]) {
        const cloud = fakeCloud({
            refuse: (method, key) =>
                method === refusedMethod && key === refusedKey
                    ? 401
                    : undefined,
        });
        await assert.rejects(
            publishRegistry(inputOf(root, cloud)),
            /** @type {RegExp} */ (message),
        );
    }
    await assert.rejects(
        publishRegistry({
            ...inputOf(root, fakeCloud()),
            environment: { CLOUDFLARE_ACCOUNT_ID: "account-id" },
        }),
        /must be set/,
    );
});

test("an upload that fails with a 5xx answer or a network error is tried once more", async (context) => {
    const root = repositoryWithRegistry(context);
    for (const status of [500, 0]) {
        let failed = false;
        const cloud = fakeCloud({
            refuse: (method) => {
                if (method !== "PUT" || failed) return undefined;
                failed = true;
                return status;
            },
        });
        await publishRegistry(inputOf(root, cloud));
        assert.equal(cloud.sent.length, 3);
    }
});

test("a registry that is not built fails, and a dry run sends nothing", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud();
    const input = inputOf(root, cloud);
    await assert.rejects(
        publishRegistry({ ...input, version: "1.4.3" }),
        /registry\/1\.4\.3 is not built/,
    );
    await publishRegistry({ ...input, dryRun: true, environment: {} });

    assert.deepEqual(cloud.requests, []);
    assert.deepEqual(
        input.lines,
        Object.keys(built).map((key) => `Would upload ${key}`),
    );
});

test("only JSON files of the version are planned", (context) => {
    const root = repositoryWithRegistry(context);
    assert.deepEqual(
        plannedUploads(root, "1.4.2").map(({ key }) => key),
        Object.keys(built),
    );
});

test("the newest version is named, after the schemas", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud();
    await nameNewest(inputOf(root, cloud));
    assert.deepEqual(cloud.sent, [...schemaNames, "versions.json"]);
    assert.equal(
        cloud.stored.get("versions.json"),
        '{"newest":{"1":"1.4.2"}}\n',
    );

    await nameNewest(inputOf(root, cloud));
    assert.equal(cloud.sent.length, 3, "a second run has nothing to do");
});

test("a fix of an older major is named and leaves the schemas", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud({
        files: { "versions.json": '{"newest":{"1":"1.4.1","2":"2.0.0"}}' },
    });
    await nameNewest(inputOf(root, cloud));

    assert.deepEqual(cloud.sent, ["versions.json"]);
});

test("versions.json that cannot be read is not replaced, and fails the run", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud({
        refuse: (_, key) => (key === "versions.json" ? 403 : undefined),
    });
    await assert.rejects(
        nameNewest(inputOf(root, cloud)),
        /403 for versions\.json/,
    );
    assert.deepEqual(cloud.sent, []);
});

test("the newest version of a major only goes up, and is never a prerelease", () => {
    const newest = { 1: "1.9.0", 2: "2.0.0" };
    assert.deepEqual(withVersion(newest, "1.10.0"), {
        1: "1.10.0",
        2: "2.0.0",
    });
    assert.deepEqual(withVersion({}, "1.1.0"), { 1: "1.1.0" });
    for (const version of ["1.9.0", "1.8.7", "2.1.0-beta.0"]) {
        assert.equal(withVersion(newest, version), newest, version);
    }
});

test("a private package has no version to upload", () => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-upload-"));
    const folder = path.join(root, "packages", "linen-ui");
    mkdirSync(folder, { recursive: true });
    writeFileSync(
        path.join(folder, "package.json"),
        '{"version":"1.0.0","private":true}',
    );
    assert.equal(readPublicVersion(root), undefined);

    writeFileSync(path.join(folder, "package.json"), '{"version":"1.0.0"}');
    assert.equal(readPublicVersion(root), "1.0.0");
    rmSync(root, { recursive: true });
});

test("the command uploads nothing while the package is private", () => {
    const root = mkdtempSync(path.join(tmpdir(), "linen-upload-"));
    const script = path.join(root, "scripts", "upload-registry.mjs");
    mkdirSync(path.join(root, "packages", "linen-ui"), { recursive: true });
    mkdirSync(path.join(root, "scripts"));
    writeFileSync(
        path.join(root, "packages", "linen-ui", "package.json"),
        '{"version":"1.0.0","private":true}',
    );
    copyFileSync(path.join(import.meta.dirname, "upload-registry.mjs"), script);
    const result = spawnSync(process.execPath, [script], { encoding: "utf8" });
    rmSync(root, { recursive: true });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(
        result.stdout.trim(),
        "linen-ui is private. Nothing uploaded.",
    );
});

test("a version is kept for a year, a root file for five minutes, and the token is only in one header", async (context) => {
    const root = repositoryWithRegistry(context);
    const cloud = fakeCloud();
    const input = inputOf(root, cloud);
    await publishRegistry(input);
    await nameNewest(input);

    for (const { url, method, headers } of cloud.requests) {
        if (new URL(url).hostname !== bucketHost) {
            assert.deepEqual(headers, {
                authorization: "Bearer secret-token-value",
            });
            continue;
        }
        assert.match(
            headers["authorization"] ?? "",
            /^AWS4-HMAC-SHA256 Credential=token-id\/\d{8}\/auto\/s3\/aws4_request, /,
        );
        assert.doesNotMatch(
            url + JSON.stringify(headers),
            /secret-token-value/,
        );
        if (method !== "PUT") continue;

        assert.equal(headers["content-type"], "application/json");
        assert.equal(
            headers["cache-control"],
            url.includes("/1.4.2/")
                ? "public, max-age=31536000, immutable"
                : "public, max-age=300",
        );
    }
    assert.doesNotMatch(
        input.lines.join("\n"),
        /secret-token-value|account-id/,
    );
});

test("a request is signed as curl signs it", () => {
    // From `curl --aws-sigv4 aws:amz:auto:s3` at the same second.
    for (const [method, query, time, signature] of [
        [
            "HEAD",
            "",
            "2027-01-02T07:48:13Z",
            "c0dff1c961bb83f96d8c06093ca574652bd91f179288ec360e0b6047248d4d3e",
        ],
        [
            "GET",
            "list-type=2&prefix=1.4.2%2F",
            "2027-01-02T09:45:57Z",
            "277303c316514426bfd6ec6f2defc4de22a6e9ebf885021dfd570b058da06357",
        ],
    ]) {
        const headers = signRequest({
            method: String(method),
            host: "127.0.0.1:18099",
            path: "/linen-ui",
            query,
            bodyHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            date: new Date(String(time)),
            id: "token-id",
            secret: "secret",
        });
        assert.ok(
            headers["authorization"]?.endsWith(`Signature=${signature}`),
            String(method),
        );
    }
});
