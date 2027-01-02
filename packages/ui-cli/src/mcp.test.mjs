import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import test from "node:test";
import { createAnswer, serve } from "./mcp.mjs";

/** @type {(readonly string[])[]} */
let ran = [];
const answer = createAnswer({
    version: "1.2.3",
    run: async (argv) => {
        ran.push(argv);
        const failed = argv.includes("broken");

        return {
            code: failed ? 1 : 0,
            output: `${JSON.stringify(
                failed
                    ? { ok: false, problems: ["No."] }
                    : {
                          ok: true,
                          components: [{ name: "a", docs: "# a\n" }],
                          ...(argv.includes("noted") && {
                              notes: ["Another registry."],
                          }),
                      },
            )}\n`,
        };
    },
});

/**
 * Sends one request.
 *
 * @param {string} method
 * @param {Record<string, unknown>} [params]
 * @returns {Promise<any>}
 */
const ask = (method, params) =>
    answer({ jsonrpc: "2.0", id: 7, method, params });

test("initialize answers with the version that was asked for, or its newest", async () => {
    const known = await ask("initialize", { protocolVersion: "2025-03-26" });
    assert.equal(known.id, 7);
    assert.equal(known.result.protocolVersion, "2025-03-26");
    assert.deepEqual(known.result.serverInfo, {
        name: "linen-ui",
        version: "1.2.3",
    });

    const unknown = await ask("initialize", { protocolVersion: "1999-01-01" });
    assert.equal(unknown.result.protocolVersion, "2025-11-25");
});

test("a notification gets no answer, and an unknown method an error", async () => {
    assert.equal(
        await answer({ jsonrpc: "2.0", method: "notifications/initialized" }),
        undefined,
    );
    assert.equal((await ask("resources/list")).error.code, -32_601);
    assert.equal(/** @type {any} */ (await answer([])).error.code, -32_600);
    // An answer is not a request, so it gets none back.
    assert.equal(
        await answer({ jsonrpc: "2.0", id: 1, result: {} }),
        undefined,
    );
});

test("each tool has a schema and no word about its command", async () => {
    const { tools } = (await ask("tools/list")).result;
    assert.ok(tools.length > 0);
    for (const tool of tools) {
        assert.equal(tool.inputSchema.type, "object");
        assert.equal("command" in tool, false);
    }
});

test("a tool runs its command, and a name is never read as an option", async () => {
    ran = [];
    const docs = await ask("tools/call", {
        name: "component_docs",
        arguments: { names: ["--overwrite", "button"] },
    });
    assert.deepEqual(docs.result, {
        content: [{ type: "text", text: "# a\n" }],
        isError: false,
    });
    await ask("tools/call", {
        name: "add_components",
        arguments: { names: ["card"], dryRun: true },
    });
    await ask("tools/call", { name: "list_components" });
    await ask("tools/call", {
        name: "search_components",
        arguments: { names: ["date", "picker"] },
    });
    await ask("tools/call", { name: "check_app", arguments: {} });
    await ask("tools/call", { name: "set_theme", arguments: {} });
    await ask("tools/call", {
        name: "set_theme",
        arguments: { theme: "--overwrite", dryRun: true },
    });
    assert.deepEqual(ran, [
        ["docs", "--json", "--", "--overwrite", "button"],
        ["add", "--json", "--dry-run", "--", "card"],
        ["list", "--json", "--"],
        ["search", "--json", "--", "date", "picker"],
        ["doctor", "--json", "--"],
        ["theme", "--json", "--"],
        ["theme", "--json", "--dry-run", "--", "--overwrite"],
    ]);

    const noted = await ask("tools/call", {
        name: "component_docs",
        arguments: { names: ["noted"] },
    });
    assert.equal(
        noted.result.content[0].text,
        "# a\n\nNote: Another registry.\n",
    );

    const broken = await ask("tools/call", {
        name: "search_components",
        arguments: { names: ["broken"] },
    });
    assert.equal(broken.result.isError, true);
    assert.match(broken.result.content[0].text, /"No\."/);
});

test("arguments that do not fit run nothing", async () => {
    ran = [];
    for (const [name, input] of [
        ["add_components", {}],
        ["add_components", { names: [] }],
        ["add_components", { names: "card" }],
        ["add_components", { names: [1] }],
        ["add_components", { names: ["card"], overwrite: true }],
        ["add_components", { names: ["card"], dryRun: "yes" }],
        ["set_theme", { theme: 1 }],
        ["list_components", { names: ["card"] }],
        ["nothing", {}],
    ]) {
        const { error } = await ask("tools/call", { name, arguments: input });
        assert.equal(error.code, -32_602, JSON.stringify(input));
    }
    assert.deepEqual(ran, []);
});

test("serve ends one command before it starts the next", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    /** @type {string[]} */
    const steps = [];
    for (const [id, name] of ["card", "menu"].entries()) {
        input.write(
            `${JSON.stringify({ id, method: "tools/call", params: { name: "add_components", arguments: { names: [name] } } })}\n`,
        );
    }
    input.end();
    await serve({
        version: "1.2.3",
        run: async (argv) => {
            steps.push(`start ${argv.at(-1)}`);
            await new Promise((resolve) => setTimeout(resolve, 10));
            steps.push(`end ${argv.at(-1)}`);

            return { code: 0, output: "{}" };
        },
        input,
        output,
    });

    assert.deepEqual(steps, [
        "start card",
        "end card",
        "start menu",
        "end menu",
    ]);
    const lines = (await output.end().toArray()).join("").trim().split("\n");
    assert.deepEqual(
        lines.map((line) => JSON.parse(line).id),
        [0, 1],
    );
});

test("serve answers line by line until its input closes", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    input.end('not json\n\n{"jsonrpc":"2.0","id":1,"method":"ping"}\n');
    await serve({
        version: "1.2.3",
        run: async () => ({ code: 0, output: "{}" }),
        input,
        output,
    });

    const lines = (await output.end().toArray()).join("").trim().split("\n");
    assert.equal(JSON.parse(lines[0] ?? "").error.code, -32_700);
    assert.deepEqual(JSON.parse(lines[1] ?? ""), {
        jsonrpc: "2.0",
        id: 1,
        result: {},
    });
});
