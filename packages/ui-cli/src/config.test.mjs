import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { configProblem, readConfig, writeConfig } from "./config.mjs";
import { temporaryFolder, fixtureApp, read } from "./testing.mjs";

/** A Node of a record that nothing is wrong with. */
const node = {
    type: "XItem",
    definition: "xItemDefinition",
    definitionFile: "x-item-definition",
};

test("a config is checked field by field, and written with its Components in order", async () => {
    const root = fixtureApp("next");
    const config = {
        $schema: "x",
        framework: "next",
        typescript: true,
        components: "src/components/ui",
        alias: "@/components/ui",
        css: "src/app/globals.css",
        registry: "https://example.test",
        installed: {
            dialog: { version: "1.0.0", hash: "b", nodes: [], needs: [] },
            button: { version: "1.0.0", hash: "a", nodes: [], needs: [] },
        },
    };

    assert.equal(configProblem(config), undefined);
    writeConfig(root, /** @type {any} */ (config));
    assert.deepEqual(
        Object.keys(JSON.parse(read(root, "linen.config.json")).installed),
        ["button", "dialog"],
    );
    assert.equal(readConfig(root).ok, true);

    /** @type {[Record<string, unknown> | unknown, string][]} */
    const broken = [
        [[], "linen.config.json must hold an object"],
        [
            { ...config, framework: "remix" },
            "framework must be one of: next, vite, package",
        ],
        [{ ...config, typescript: "yes" }, "typescript must be true or false"],
        [
            { ...config, components: "/abs" },
            "components must be a path inside the app, written with /",
        ],
        [
            { ...config, css: "a\\b.css" },
            "css must be a path inside the app, written with /",
        ],
        [
            { ...config, css: "../globals.css" },
            "css must be a path inside the app, written with /",
        ],
        [
            { ...config, components: "C:/x" },
            "components must be a path inside the app, written with /",
        ],
        [{ ...config, alias: "" }, "alias must be text"],
        ...[
            "@C:/Program Files/Git/components/ui",
            "@\\components\\ui",
            '@/ui"',
            "@/ui\n",
        ].map(
            (alias) =>
                /** @type {[unknown, string]} */ ([
                    { ...config, alias },
                    `alias must be an import path, such as @/components/ui, and not ${JSON.stringify(alias)}`,
                ]),
        ),
        [{ ...config, registry: 1 }, "registry must be text"],
        [{ ...config, installed: [] }, "installed must be an object"],
        [
            { ...config, installed: { button: { version: "1.0.0" } } },
            "installed.button must have a version and a hash",
        ],
        [
            { ...config, installed: { button: 1 } },
            "installed.button must have a version and a hash",
        ],
        ...[
            { type: "my-type" },
            { type: 5 },
            { type: "1x" },
            { definition: "my-def" },
            { definition: 7 },
        ].map((change) => {
            const [key] = Object.keys(change);

            return /** @type {[unknown, string]} */ ([
                {
                    ...config,
                    installed: {
                        x: {
                            version: "1.0.0",
                            hash: "a",
                            nodes: [{ ...node, ...change }],
                        },
                    },
                },
                `installed.x.nodes.${key} must be a plain name`,
            ]);
        }),
        ...[undefined, "button", ["button", 1], ["../button"]].map(
            (needs) =>
                /** @type {[unknown, string]} */ ([
                    {
                        ...config,
                        installed: {
                            x: {
                                version: "1.0.0",
                                hash: "a",
                                nodes: [],
                                needs,
                            },
                        },
                    },
                    "installed.x.needs must be a list of Component names",
                ]),
        ),
    ];
    for (const [value, problem] of broken) {
        assert.equal(configProblem(value), problem);
    }

    for (const alias of ["..", "~/ui", "#ui", "$lib/ui", "@/my ui"]) {
        assert.equal(configProblem({ ...config, alias }), undefined);
    }

    // A file name and a folder may keep dashes, and the Nodes go into code.
    /** What is wrong with a record that has these `nodes`. */
    const nodesProblem = (/** @type {unknown} */ nodes) =>
        configProblem({
            ...config,
            installed: {
                x: { version: "1.0.0", hash: "a", nodes, needs: [] },
            },
        });
    assert.equal(nodesProblem([]), undefined);
    assert.equal(
        nodesProblem([{ ...node, component: "XModule", folder: "x-y" }]),
        undefined,
    );
    for (const nodes of [undefined, "XItem"]) {
        assert.equal(
            nodesProblem(nodes),
            "installed.x.nodes must be a list of Nodes",
        );
    }
    for (const [key, given] of /** @type {const} */ ([
        ["type", undefined],
        ["component", "X Item"],
        ["definition", undefined],
        ["definitionFile", "x definition"],
        ["folder", "../x"],
    ])) {
        assert.equal(
            nodesProblem([{ ...node, [key]: given }]),
            `installed.x.nodes.${key} must be a plain name`,
        );
    }

    writeFileSync(
        path.join(root, "linen.config.json"),
        JSON.stringify({ ...config, alias: "" }),
    );
    assert.deepEqual(readConfig(root), {
        ok: false,
        missing: false,
        problem: "linen.config.json: alias must be text.",
    });
    assert.equal(readConfig(temporaryFolder("cli-empty")).missing, true);
});

test("a name in the record that is not plain is refused, because it is written as code", () => {
    const base = {
        $schema: "x",
        framework: "next",
        typescript: true,
        components: "ui",
        alias: "@/ui",
        css: "a.css",
        registry: "r",
    };
    const entry = { version: "1.0.0", hash: "x", nodes: [], needs: [] };
    /** The record of `card` with its Node changed. */
    const withNode = (/** @type {object} */ change) => ({
        card: { ...entry, nodes: [{ ...node, ...change }] },
    });

    assert.equal(
        configProblem({
            ...base,
            installed: withNode({ type: "Card" }),
        }),
        undefined,
    );
    assert.equal(
        configProblem({
            ...base,
            installed: withNode({ type: "Card; evil()" }),
        }),
        "installed.card.nodes.type must be a plain name",
    );
    assert.equal(
        configProblem({
            ...base,
            installed: withNode({ definition: "x\ny" }),
        }),
        "installed.card.nodes.definition must be a plain name",
    );
    assert.equal(
        configProblem({ ...base, installed: { "../card": entry } }),
        "installed.../card is not the name of a Component",
    );
});

test("a shared package names no shared package of its own", () => {
    const config = {
        $schema: "x",
        framework: "package",
        typescript: true,
        components: "src/components/ui",
        alias: "..",
        registry: "https://example.test",
        installed: {},
    };

    assert.equal(configProblem(config), undefined);
    assert.equal(
        configProblem({ ...config, shared: "../ui" }),
        "shared belongs in an app, not in the shared package itself",
    );
});

test("a linen.config.json that cannot be read is not called invalid JSON", () => {
    const root = temporaryFolder("cli-config");
    mkdirSync(path.join(root, "linen.config.json"));

    assert.deepEqual(readConfig(root), {
        ok: false,
        missing: false,
        problem: "linen.config.json could not be read.",
    });
});
