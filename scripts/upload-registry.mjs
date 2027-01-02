/**
 * Publishes the registry of the version in this checkout to the R2 bucket
 * behind the registry address. The release workflow runs it twice:
 *
 * 1. Before npm publish, without a flag. It builds the registry from the
 *    sources, compares it with `<version>/` in the bucket, uploads what is
 *    missing, and compares again. It fails when a file is still missing or
 *    different, so npm never gets a version that `add` has no files for.
 * 2. After npm publish, with `--name-newest`. It names the version in
 *    `versions.json`, which is how the command knows that it can offer an
 *    upgrade, and uploads the two JSON Schemas at the root. Not earlier,
 *    because nobody can install the version before.
 *
 * `pnpm registry:upload` is the first run from a computer, for when GitHub
 * cannot do it. Run it on the commit that is released: the release then finds
 * the files there. `--dry-run` lists the files and sends nothing.
 *
 * `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` come from the
 * environment, and neither is printed. Every request goes to the S3 API of
 * R2. Cloudflare takes a token that is limited to the objects of one bucket
 * only there. The public address is not asked, because the bot protection of
 * its domain refuses the machines of GitHub.
 *
 * Nothing is uploaded while `linen-ui` is private.
 */

import { spawnSync } from "node:child_process";
import { createHash, createHmac } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const registryBucket = "linen-ui";

/** A version's files never change, so anyone may keep them for a year. */
const versionedCache = "public, max-age=31536000, immutable";
/** The files at the root are written again by each release. */
const rootCache = "public, max-age=300";

if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    await main();
}

/** Builds the registry of this checkout's version and uploads it, or lists it with `--dry-run`. */
async function main() {
    const repositoryRoot = path.join(import.meta.dirname, "..");
    const version = readPublicVersion(repositoryRoot);
    if (version === undefined) {
        console.log("linen-ui is private. Nothing uploaded.");
        return;
    }

    if (process.argv.includes("--name-newest")) {
        await reportFailure(() =>
            nameNewest({
                repositoryRoot,
                version,
                environment: process.env,
                fetcher: fetch,
                log: console.log,
            }),
        );
        return;
    }

    const registryBuild = path.join(
        repositoryRoot,
        "packages",
        "ui-cli",
        "scripts",
        "build-registry.mjs",
    );
    const built = spawnSync(process.execPath, [registryBuild], {
        stdio: "inherit",
    });
    if (built.status !== 0) {
        console.error("The registry could not be built.");
        process.exitCode = 1;
        return;
    }

    await reportFailure(() =>
        publishRegistry({
            repositoryRoot,
            version,
            dryRun: process.argv.includes("--dry-run"),
            environment: process.env,
            fetcher: fetch,
            log: console.log,
        }),
    );
}

/**
 * Runs the work, and turns an error into one line and exit code 1.
 *
 * @param {() => Promise<void>} work
 * @returns {Promise<void>}
 */
async function reportFailure(work) {
    try {
        await work();
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        process.exitCode = 1;
    }
}

/**
 * The version of `linen-ui` in this checkout.
 *
 * @param {string} repositoryRoot
 * @returns {string | undefined} `undefined` when the package is private, so there is nothing to publish.
 */
export function readPublicVersion(repositoryRoot) {
    const manifestPath = path.join(
        repositoryRoot,
        "packages",
        "linen-ui",
        "package.json",
    );
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    return manifest.private === true ? undefined : manifest.version;
}

/**
 * The JSON files of a version, as they belong in the bucket.
 *
 * @param {string} repositoryRoot
 * @param {string} version
 * @returns {UploadType[]} Empty when the registry folder is not built.
 * @example
 * plannedUploads(process.cwd(), "1.4.2")
 */
export function plannedUploads(repositoryRoot, version) {
    const folder = path.join(repositoryRoot, "registry", version);
    if (!existsSync(folder)) return [];

    return readdirSync(folder)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => ({
            key: `${version}/${name}`,
            body: readFileSync(path.join(folder, name)),
            cacheControl: versionedCache,
        }));
}

/**
 * Makes the bucket hold the registry of one version, and proves it. Files that
 * are there already are not sent again.
 *
 * @param {object} input
 * @param {string} input.repositoryRoot
 * @param {string} input.version
 * @param {boolean} input.dryRun
 * @param {Record<string, string | undefined>} input.environment Holds `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
 * @param {typeof fetch} input.fetcher
 * @param {(message: string) => void} input.log
 * @returns {Promise<void>}
 * @throws {Error} When the registry is not built, the credentials are missing, a request fails, a file of a version on npm would change, or the bucket does not hold every file in the end.
 */
export async function publishRegistry(input) {
    const { repositoryRoot, version, dryRun, environment, fetcher, log } =
        input;
    const uploads = plannedUploads(repositoryRoot, version);
    if (uploads.length === 0) {
        throw new Error(`registry/${version} is not built.`);
    }

    if (dryRun) {
        for (const upload of uploads) log(`Would upload ${upload.key}`);
        return;
    }

    const keys = await readKeys(environment, fetcher);
    const stored = await readStored(version, keys, fetcher);
    const changed = uploads.filter((upload) => !isStored(upload, stored));
    const replaced = changed.filter(({ key }) => stored.has(key));
    // An app may have copied them, and its record names their hash.
    if (replaced.length > 0 && (await isOnNpm(version, fetcher))) {
        throw new Error(
            `${version} is on npm, and the bucket has other files for it: ${namesOf(replaced)}. A released version never changes.`,
        );
    }

    for (const upload of changed) {
        await uploadFile(upload, keys, fetcher);
        log(`Uploaded ${upload.key}`);
    }

    if (changed.length > 0) {
        const after = await readStored(version, keys, fetcher);
        const wrong = uploads.filter((upload) => !isStored(upload, after));
        if (wrong.length > 0) {
            throw new Error(
                `The bucket does not have the right files for ${version}: ${namesOf(wrong)}.`,
            );
        }
    }
    log(`The bucket has all ${uploads.length} files of ${version}.`);
}

/**
 * Names the version in `versions.json` when it is the newest of its major.
 * When it is the newest of all, the JSON Schemas at the root become its own.
 *
 * @param {object} input
 * @param {string} input.repositoryRoot
 * @param {string} input.version
 * @param {Record<string, string | undefined>} input.environment Holds `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
 * @param {typeof fetch} input.fetcher
 * @param {(message: string) => void} input.log
 * @returns {Promise<void>}
 * @throws {Error} When the credentials are missing or a request fails.
 */
export async function nameNewest(input) {
    const { repositoryRoot, version, environment, fetcher, log } = input;
    const keys = await readKeys(environment, fetcher);
    const key = "versions.json";
    const response = await sendToBucket({ method: "GET", key }, keys, fetcher);
    if (!response.ok && response.status !== 404) {
        throw new Error(`Cloudflare answered ${response.status} for ${key}.`);
    }
    const current = response.ok ? (await response.json()).newest : {};
    const newest = withVersion(current, version);
    if (newest === current) {
        log(`${key} stays as it is.`);
        return;
    }

    const major = Number(version.split(".")[0]);
    const schemas =
        major === Math.max(...Object.keys(newest).map(Number))
            ? ["registry.schema.json", "linen-config.schema.json"]
            : [];
    // versions.json goes last: a run that stops early names nothing, so the
    // next one sends everything again.
    for (const upload of [
        ...schemas.map((name) => ({
            key: name,
            body: readFileSync(
                path.join(repositoryRoot, "packages", "ui-cli", name),
            ),
        })),
        { key, body: Buffer.from(`${JSON.stringify({ newest })}\n`) },
    ]) {
        await uploadFile({ ...upload, cacheControl: rootCache }, keys, fetcher);
        log(`Uploaded ${upload.key}`);
    }
}

/**
 * The newest version of each major, after a release.
 *
 * @param {Record<string, string>} newest By major.
 * @param {string} version The released version.
 * @returns {Record<string, string>} The same object when nothing changes: for an older version, and for a prerelease, which is offered to nobody.
 * @example
 * withVersion({ 1: "1.4.0" }, "1.5.0") // { 1: "1.5.0" }
 */
export function withVersion(newest, version) {
    if (version.includes("-")) return newest;

    const [major = ""] = version.split(".");
    const current = newest[major];
    const isNewer =
        current === undefined ||
        version.localeCompare(current, "en", { numeric: true }) > 0;

    return isNewer ? { ...newest, [major]: version } : newest;
}

/**
 * One file for the bucket.
 *
 * @typedef {{ key: string, body: Buffer<ArrayBuffer>, cacheControl: string }} UploadType
 */

/**
 * The files of a version in the bucket.
 *
 * @param {string} version
 * @param {KeysType} keys
 * @param {typeof fetch} fetcher
 * @returns {Promise<Map<string, string>>} The MD5 of each file by its key. R2 gives it as the ETag of a file sent in one request.
 */
async function readStored(version, keys, fetcher) {
    const response = await sendToBucket(
        {
            method: "GET",
            key: "",
            query: `list-type=2&prefix=${encodeURIComponent(`${version}/`)}`,
        },
        keys,
        fetcher,
    );
    if (!response.ok) {
        throw new Error(
            `Cloudflare answered ${response.status} for the files of the bucket ${registryBucket}.`,
        );
    }
    const list = await response.text();
    if (list.includes("<IsTruncated>true</IsTruncated>")) {
        throw new Error(
            `The bucket has more files for ${version} than one list holds.`,
        );
    }

    return new Map(
        [...list.matchAll(/<Contents>(.*?)<\/Contents>/gs)].map(
            ([, entry = ""]) => [
                /<Key>(.*?)<\/Key>/.exec(entry)?.[1] ?? "",
                /<ETag>.*?([\da-f]{32}).*?<\/ETag>/.exec(entry)?.[1] ?? "",
            ],
        ),
    );
}

/**
 * Whether the bucket has exactly this file.
 *
 * @param {UploadType} upload
 * @param {Map<string, string>} stored
 * @returns {boolean}
 */
function isStored({ key, body }, stored) {
    return stored.get(key) === createHash("md5").update(body).digest("hex");
}

/**
 * Whether npm has this version of `linen-ui`.
 *
 * @param {string} version
 * @param {typeof fetch} fetcher
 * @returns {Promise<boolean>}
 */
async function isOnNpm(version, fetcher) {
    const { status } = await withRetry(() =>
        fetcher(`https://registry.npmjs.org/linen-ui/${version}`),
    );
    if (status !== 200 && status !== 404) {
        throw new Error(`npm answered ${status} for linen-ui ${version}.`);
    }

    return status === 200;
}

/**
 * The first keys, for a message.
 *
 * @param {UploadType[]} uploads
 * @returns {string}
 */
function namesOf(uploads) {
    const names = uploads.slice(0, 5).map(({ key }) => key);
    const more = uploads.length - names.length;

    return names.join(", ") + (more > 0 ? ` and ${more} more` : "");
}

/**
 * What signs a request to the S3 API.
 *
 * @typedef {{ accountId: string, id: string, secret: string }} KeysType
 */

/**
 * Turns the API token into the keys of the S3 API: its id, which Cloudflare
 * gives for the token, and the SHA-256 of its value.
 *
 * @param {Record<string, string | undefined>} environment
 * @param {typeof fetch} fetcher
 * @returns {Promise<KeysType>}
 */
async function readKeys(environment, fetcher) {
    const accountId = environment.CLOUDFLARE_ACCOUNT_ID;
    const token = environment.CLOUDFLARE_API_TOKEN;
    if (!accountId || !token) {
        throw new Error("CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN must be set to upload the registry.");
    }

    const response = await withRetry(() =>
        fetcher(
            `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/tokens/verify`,
            { headers: { authorization: `Bearer ${token}` } },
        ),
    );
    if (!response.ok) {
        throw new Error(
            `Cloudflare answered ${response.status} for the token. It has to be an API token of the account, and active.`,
        );
    }
    const { result } = await response.json();

    return { accountId, id: result.id, secret: sha256(token) };
}

/**
 * Sends one file to the bucket.
 *
 * @param {UploadType} upload
 * @param {KeysType} keys
 * @param {typeof fetch} fetcher
 * @returns {Promise<void>}
 */
async function uploadFile(upload, keys, fetcher) {
    const response = await sendToBucket(
        {
            method: "PUT",
            key: upload.key,
            body: upload.body,
            headers: {
                "content-type": "application/json",
                "cache-control": upload.cacheControl,
            },
        },
        keys,
        fetcher,
    );
    if (!response.ok) {
        throw new Error(
            `Cloudflare answered ${response.status} for ${upload.key}.`,
        );
    }
}

/**
 * Sends a request to the bucket, signed with AWS Signature Version 4.
 *
 * @param {{ method: string, key: string, query?: string, body?: Buffer<ArrayBuffer>, headers?: Record<string, string> }} request An empty `key` is the bucket itself. `query` is encoded, with its names in order.
 * @param {KeysType} keys
 * @param {typeof fetch} fetcher
 * @returns {Promise<Response>}
 */
function sendToBucket(request, keys, fetcher) {
    const { method, key, query = "", body, headers } = request;
    const host = `${keys.accountId}.r2.cloudflarestorage.com`;
    const objectPath = ["", registryBucket, ...key.split("/")]
        .map(encodeURIComponent)
        .join("/")
        .replace(/\/$/, "");

    return withRetry(() => {
        const signed = signRequest({
            method,
            host,
            path: objectPath,
            query,
            bodyHash: sha256(body ?? ""),
            date: new Date(),
            id: keys.id,
            secret: keys.secret,
        });

        return fetcher(`https://${host}${objectPath}${query && `?${query}`}`, {
            method,
            headers: { ...headers, ...signed },
            ...(body && { body }),
        });
    });
}

/**
 * The headers that sign a request with AWS Signature Version 4, for the
 * region `auto` of R2.
 *
 * @param {{ method: string, host: string, path: string, query?: string, bodyHash: string, date: Date, id: string, secret: string, region?: string }} request
 * @returns {Record<string, string>}
 */
export function signRequest(request) {
    const { method, host, path: objectPath, bodyHash, id, secret } = request;
    const time = request.date.toISOString().replace(/[-:]|\.\d+/g, "");
    const day = time.slice(0, 8);
    const scope = [day, request.region ?? "auto", "s3", "aws4_request"];
    const names = "host;x-amz-content-sha256;x-amz-date";
    const canonical = [
        method,
        objectPath,
        request.query ?? "",
        `host:${host}`,
        `x-amz-content-sha256:${bodyHash}`,
        `x-amz-date:${time}`,
        "",
        names,
        bodyHash,
    ].join("\n");
    const text = [
        "AWS4-HMAC-SHA256",
        time,
        scope.join("/"),
        sha256(canonical),
    ].join("\n");
    /** @type {string | Buffer} */
    let signingKey = `AWS4${secret}`;
    for (const part of scope) signingKey = hmac(signingKey, part);
    const signature = hmac(signingKey, text).toString("hex");

    return {
        authorization: `AWS4-HMAC-SHA256 Credential=${id}/${scope.join("/")}, SignedHeaders=${names}, Signature=${signature}`,
        "x-amz-content-sha256": bodyHash,
        "x-amz-date": time,
    };
}

/**
 * Sends a request, and once more after a network error or a 5xx answer.
 *
 * @param {() => Promise<Response>} send
 * @returns {Promise<Response>}
 */
async function withRetry(send) {
    const response = await send().catch(() => undefined);

    return response === undefined || response.status >= 500 ? send() : response;
}

/**
 * @param {string | Buffer} value
 * @returns {string} In hexadecimal.
 */
function sha256(value) {
    return createHash("sha256").update(value).digest("hex");
}

/**
 * @param {string | Buffer} key
 * @param {string} value
 * @returns {Buffer}
 */
function hmac(key, value) {
    return createHmac("sha256", key).update(value).digest();
}
