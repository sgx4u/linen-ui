import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { add } from "./add.mjs";
import { isPackageName } from "./package-manager.mjs";
import {
    isFileName,
    isRegistryComponent,
    isRegistryIndex,
    openRegistry,
    registryMaxBytes,
    registryTimeout,
} from "./registry.mjs";
import {
    appWithRegistry,
    localRegistry,
    read,
    registryComponent,
    testEnvironment,
} from "./testing.mjs";

const address = "https://registry.example";

/**
 * Starts a real server on this computer that answers with `handler`, and
 * stops it when the test ends.
 *
 * @param {import("node:test").TestContext} context
 * @param {import("node:http").RequestListener} handler
 * @returns {Promise<string>} Its address.
 */
async function serve(context, handler) {
    const server = createServer(handler).listen(0, "127.0.0.1");
    await once(server, "listening");
    context.after(() => {
        server.closeAllConnections();
        server.close();
    });
    const { port } = /** @type {import("node:net").AddressInfo} */ (
        server.address()
    );

    return `http://127.0.0.1:${port}`;
}

test("a registry that never answers, or stalls half way, fails with one sentence", async (context) => {
    const silent = await serve(context, () => {});
    const stalled = await serve(context, (_request, response) => {
        response.write('{ "version": ');
    });

    for (const address of [silent, stalled]) {
        await assert.rejects(
            openRegistry({ address, version: "1.2.3", timeout: 200 }).index(),
            {
                message: `The registry did not answer ${address}/1.2.3/index.json within 0.2 seconds. Try again later.`,
            },
        );
    }
    assert.equal(registryTimeout, 30_000);
});

test("a server that is not there, or drops the connection, could not be reached", async (context) => {
    const dropped = await serve(context, (request) => {
        request.socket.destroy();
    });

    for (const address of [dropped, "http://127.0.0.1:1"]) {
        await assert.rejects(
            openRegistry({ address, version: "1.2.3" }).index(),
            /The registry could not be reached at http/,
        );
    }
});

test("a Component is read from a real server, whole", async (context) => {
    const text = "// é ✓\n".repeat(50_000);
    const big = registryComponent("card", {
        typescript: [
            { path: "card.tsx", text },
            { path: "card-definition.ts", text: "x" },
        ],
    });
    const address = await serve(context, (_request, response) => {
        response.end(JSON.stringify(big));
    });

    assert.deepEqual(
        await openRegistry({ address, version: "1.2.3" }).component("card"),
        big,
    );
});

test("a download stops once it is over the cap", async () => {
    let pulled = 0;
    let cancelled = 0;
    const registry = openRegistry({
        address,
        version: "1.2.3",
        maxBytes: 10_000,
        fetcher: async () =>
            new Response(
                new ReadableStream({
                    pull(controller) {
                        pulled += 1;
                        controller.enqueue(new Uint8Array(1000));
                    },
                    cancel() {
                        cancelled += 1;
                    },
                }),
            ),
    });

    await assert.rejects(registry.index(), /is larger than/);
    assert.ok(pulled < 20, `read ${pulled} chunks`);
    assert.equal(cancelled, 1);
    assert.equal(registryMaxBytes, 5 * 1024 * 1024);
});

const card = registryComponent("card");

test("a registry Component is refused for each of the unsafe or inconsistent forms", () => {
    assert.equal(isRegistryComponent(card, "card", "1.2.3"), true);
    /**
     * A file list of `paths`, with the Definition file of `card` added, so
     * that a case fails for the reason it names and not for a missing
     * Definition file.
     */
    const files = (/** @type {string[]} */ ...paths) =>
        [...paths, "card-definition.ts"].map((item) => ({
            path: item,
            text: "x",
        }));
    /** A file list of exactly `paths`. */
    const plain = (/** @type {string[]} */ ...paths) =>
        paths.map((item) => ({ path: item, text: "x" }));

    /** `card` with its Node changed. */
    const withNode = (/** @type {object} */ change) => ({
        nodes: [{ ...card.nodes[0], ...change }],
    });

    for (const [why, broken] of /** @type {const} */ ([
        ["Windows device name", { typescript: files("con.tsx", "index.ts") }],
        ["device name in capitals", { typescript: files("COM1.ts") }],
        ["device name with no extension", { typescript: files("nul") }],
        ["device name com9", { typescript: files("com9.ts") }],
        ["lpt1 with an extension", { typescript: files("lpt1.test.ts") }],
        ["name ending in a dot", { typescript: files("a.") }],
        ["name ending in a dash", { typescript: files("a-") }],
        ["two names alike", { typescript: files("a.ts", "a.ts") }],
        ["two names alike in capitals", { typescript: files("a.ts", "A.ts") }],
        [
            "javascript with another name",
            { javascript: files("card.jsx", "other.js") },
        ],
        ["javascript with too few files", { javascript: files("card.jsx") }],
        [
            "javascript that kept .tsx",
            { javascript: files("card.tsx", "index.js") },
        ],
        ["library types that are no text", { libraryTypes: ["type A = 1;"] }],
        ["nodes that are no list", { nodes: {} }],
        ["no nodes field", { nodes: undefined }],
        ["a type that is a list", withNode({ type: ["Card"] })],
        ["a type that is a number", withNode({ type: 5 })],
        ["a definition that is a list", withNode({ definition: ["x"] })],
        ["a definition that is reserved", withNode({ definition: "class" })],
        ["a definition that is delete", withNode({ definition: "delete" })],
        ["a generated definition name", withNode({ definition: "catalog" })],
        ["a definition with a dollar", withNode({ definition: "a$b" })],
        ["a definition file that is a list", withNode({ definitionFile: [] })],
        ["a node without a Definition", { nodes: [{ type: "CardItem" }] }],
        [
            "a node whose Definition is in no file",
            withNode({ definitionFile: "card-item-definition" }),
        ],
        ["a folder that is not needed", withNode({ folder: "other" })],
        [
            "a folder that is no plain name",
            { ...withNode({ folder: "../x" }), needs: ["x"] },
        ],
        ["a folder that is the Component itself", withNode({ folder: "card" })],
        ["version that is a number", { version: 1 }],
        ["version of another release", { version: "9.9.9" }],
        ["a Component that needs itself", { needs: ["card"] }],
        ["needs named twice", { needs: ["button", "button"] }],
        ["needs that is not a plain name", { needs: ["../x"] }],
        ["needs that is a generated file", { needs: ["catalog"] }],
        ["a range for a package", { packages: { "lucide-react": "^0.5.1" } }],
        ["a tag for a package", { packages: { "lucide-react": "latest" } }],
        ["a url for a package", { packages: { "lucide-react": "git+x" } }],
        ["a package name that is not plain", { packages: { "../x": "1.0.0" } }],
        ["a generated type name", withNode({ type: "PageRegistryType" })],
    ])) {
        assert.equal(
            isRegistryComponent({ ...card, ...broken }, "card", "1.2.3"),
            false,
            why,
        );
    }

    // A Component whose name is a generated file.
    for (const name of ["catalog", "components"]) {
        assert.equal(
            isRegistryComponent({ ...card, name }, name, "1.2.3"),
            false,
        );
    }

    // What stays allowed.
    for (const allowed of [
        { typescript: files("button.tsx", "x-1.test.ts", "a", "0") },
        {
            javascript: plain("index.js", "card.jsx", "card-definition.js"),
            typescript: files("card.tsx", "index.ts"),
        },
        { packages: { "@scope/pkg": "1.2.3-beta.1" } },
        withNode({ definition: "buttonDefinition" }),
        { nodes: [] },
        { libraryTypes: "export type SideType = string;" },
        {
            ...withNode({ folder: "other" }),
            needs: ["other"],
            typescript: files(),
        },
    ]) {
        assert.equal(
            isRegistryComponent({ ...card, ...allowed }, "card", "1.2.3"),
            true,
            JSON.stringify(allowed),
        );
    }
    assert.equal(isFileName("nuls.ts"), true);
    assert.equal(isFileName("conf.ts"), true);
    assert.equal(isPackageName("a/b"), false);
});

test("an index is refused for a duplicate name or Node type, a Component that needs itself and a generated name", () => {
    const entry = { name: "a", types: ["A"], helper: false, needs: [] };
    assert.equal(isRegistryIndex({ version: "1", components: [entry] }), true);
    // Entries need not say their types.
    assert.equal(
        isRegistryIndex({
            version: "1",
            components: [{ name: "a", helper: false, needs: [] }],
        }),
        true,
    );

    for (const components of [
        [entry, entry],
        [entry, { ...entry, name: "b" }],
        [{ ...entry, needs: ["a"] }],
        [{ ...entry, name: "catalog" }],
        [{ ...entry, name: "components" }],
        [{ ...entry, types: "A" }],
        [{ ...entry, types: ["a"] }],
        [{ ...entry, types: ["A", "A"] }],
        [{ ...entry, needs: ["b", "b"] }],
    ]) {
        assert.equal(
            isRegistryIndex({ version: "1", components }),
            false,
            JSON.stringify(components),
        );
    }
});

test("a registry file that says it is for another version is refused with both versions named", async () => {
    const root = appWithRegistry([card]);
    const folder = path.join(
        fileURLToPath(JSON.parse(read(root, "linen.config.json")).registry),
        "1.2.3",
    );
    writeFileSync(
        path.join(folder, "card.json"),
        JSON.stringify({ ...card, version: "1.2.4" }),
    );

    const result = await add({
        root,
        names: ["card"],
        flags: {},
        environment: testEnvironment(),
    });
    assert.equal(result.ok, false);
    assert.equal(
        /** @type {{ problems: string[] }} */ (result).problems[0],
        'The registry file of "card" says it is for version 1.2.4, but version 1.2.3 was asked for.',
    );

    writeFileSync(
        path.join(folder, "index.json"),
        JSON.stringify({ version: "0.0.1", components: [] }),
    );
    await assert.rejects(
        openRegistry({
            address: JSON.parse(read(root, "linen.config.json")).registry,
            version: "1.2.3",
        }).index(),
        /The registry index says it is for version 0\.0\.1, but version 1\.2\.3 was asked for\./,
    );
});

test("a Component whose Node names a definitionFile it does not hold is refused", () => {
    /** A file list of exactly `names`. */
    const paths = (/** @type {string[]} */ ...names) =>
        names.map((item) => ({ path: item, text: "x" }));

    assert.equal(isRegistryComponent(card, "card", "1.2.3"), true);
    assert.equal(
        isRegistryComponent(
            { ...card, typescript: paths("card.tsx", "card-definition.ts") },
            "card",
            "1.2.3",
        ),
        true,
    );
    for (const files of [
        paths("card.tsx", "index.ts"),
        // The extension counts: the catalog imports the .ts file.
        paths("card.tsx", "card-definition.tsx"),
        paths("card.tsx", "Card-definition.ts"),
    ]) {
        assert.equal(
            isRegistryComponent(
                { ...card, typescript: files },
                "card",
                "1.2.3",
            ),
            false,
            JSON.stringify(files),
        );
    }
    assert.equal(
        isRegistryComponent(
            {
                ...card,
                nodes: [
                    {
                        ...card.nodes[0],
                        definitionFile: "other-definition",
                    },
                ],
            },
            "card",
            "1.2.3",
        ),
        false,
    );
});

test("a file: registry file over the cap is refused, and a missing one is not found", async () => {
    const address = localRegistry([card]);
    const small = openRegistry({ address, version: "1.2.3" });
    assert.equal((await small.component("card")).name, "card");

    const tight = openRegistry({ address, version: "1.2.3", maxBytes: 50 });
    await assert.rejects(
        tight.component("card"),
        /is larger than [\d.e-]+ MB, so it was not read\./u,
    );
    await assert.rejects(tight.index(), /larger than/u);

    // A file exactly at the cap is still read.
    const size = Buffer.byteLength(JSON.stringify(card));
    const exact = openRegistry({ address, version: "1.2.3", maxBytes: size });
    assert.equal((await exact.component("card")).name, "card");
    await assert.rejects(
        openRegistry({
            address,
            version: "1.2.3",
            maxBytes: size - 1,
        }).component("card"),
        /larger than/u,
    );

    // A file just over the real cap of 5 MB.
    const big = localRegistry([card]);
    writeFileSync(
        path.join(fileURLToPath(big), "1.2.3", "card.json"),
        " ".repeat(registryMaxBytes + 1),
    );
    await assert.rejects(
        openRegistry({ address: big, version: "1.2.3" }).component("card"),
        /is larger than 5 MB, so it was not read\./u,
    );

    // Not there at all still reads as not found.
    await assert.rejects(
        small.component("nope"),
        /The registry file of "nope" for version 1\.2\.3 is missing or not valid\./u,
    );
    const empty = localRegistry([]);
    rmSync(path.join(fileURLToPath(empty), "1.2.3", "index.json"));
    await assert.rejects(
        openRegistry({ address: empty, version: "1.2.3" }).index(),
        /The registry has no files for version 1\.2\.3 of linen-ui\./u,
    );
});

test("a file: address that is a folder is an error, not a missing file", async () => {
    const address = localRegistry([card]);
    mkdirSync(path.join(fileURLToPath(address), "1.2.3", "folder.json"));

    await assert.rejects(
        openRegistry({ address, version: "1.2.3" }).component("folder"),
        /EISDIR|illegal operation|EPERM|EACCES/u,
    );
});

test("the body of a 404 or an error answer is cancelled, so the connection closes", async () => {
    for (const [status, message] of /** @type {const} */ ([
        [404, /is missing or not valid/],
        [500, /The registry answered 500 for/],
    ])) {
        let cancelled = 0;
        const registry = openRegistry({
            address,
            version: "1.2.3",
            fetcher: async () =>
                new Response(
                    new ReadableStream({
                        cancel() {
                            cancelled += 1;
                        },
                    }),
                    { status },
                ),
        });

        await assert.rejects(registry.component("card"), message);
        assert.equal(cancelled, 1, String(status));
    }
});
