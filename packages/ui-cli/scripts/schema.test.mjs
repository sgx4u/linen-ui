import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { add } from "../src/add.mjs";
import { runCli } from "../src/cli.mjs";
import { configProblem } from "../src/config.mjs";
import { isRegistryComponent, isRegistryIndex } from "../src/registry.mjs";
import {
    appWithRegistry,
    fakeRunner,
    fixtureApp,
    read,
    registryComponent,
    temporaryFolder,
    testEnvironment,
} from "../src/testing.mjs";
import {
    buildRegistry,
    withJavaScript,
    writeRegistry,
} from "./build-registry.mjs";

const registrySchema = JSON.parse(
    readFileSync(
        path.join(import.meta.dirname, "..", "registry.schema.json"),
        "utf8",
    ),
);
const configSchema = JSON.parse(
    readFileSync(
        path.join(import.meta.dirname, "..", "linen-config.schema.json"),
        "utf8",
    ),
);

/**
 * A tiny JSON Schema checker for what these two schemas use: `$ref`,
 * `oneOf`, `anyOf`, `not`, `enum`, `const`, `type`, `required`,
 * `properties`, `additionalProperties`, `propertyNames`, `items`,
 * `minItems`, `uniqueItems`, `minLength` and `pattern`. It has no
 * dependency.
 *
 * @param {any} schema The part of the schema to check against.
 * @param {unknown} value Parsed JSON.
 * @param {any} root The schema the `$ref`s point into.
 * @param {string} [where] The path of `value`, for the messages.
 * @returns {string[]} What does not fit, empty when it all does.
 */
function check(schema, value, root, where = "$") {
    if (schema.$ref !== undefined) {
        const target = /** @type {string} */ (schema.$ref)
            .replace(/^#\//, "")
            .split("/")
            .reduce((node, key) => node[key], root);
        const errors = check(target, value, root, where);
        const { $ref, ...rest } = schema;

        return $ref === undefined
            ? errors
            : [...errors, ...check(rest, value, root, where)];
    }

    /** @type {string[]} */
    const errors = [];
    const kind = Array.isArray(value)
        ? "array"
        : value === null
          ? "null"
          : typeof value;
    if (schema.type !== undefined) {
        const fits =
            schema.type === "integer"
                ? Number.isInteger(value)
                : schema.type === kind;
        if (!fits) errors.push(`${where}: not ${schema.type}`);
    }
    if (schema.enum !== undefined && !schema.enum.includes(value)) {
        errors.push(`${where}: not one of the listed values`);
    }
    if (schema.const !== undefined && schema.const !== value) {
        errors.push(`${where}: not ${schema.const}`);
    }
    if (
        schema.not !== undefined &&
        check(schema.not, value, root, where).length === 0
    ) {
        errors.push(`${where}: matches what is not allowed`);
    }
    if (schema.anyOf !== undefined) {
        if (
            !schema.anyOf.some(
                (/** @type {any} */ option) =>
                    check(option, value, root, where).length === 0,
            )
        ) {
            errors.push(`${where}: matches none of anyOf`);
        }
    }
    if (schema.oneOf !== undefined) {
        const fitting = schema.oneOf.filter(
            (/** @type {any} */ option) =>
                check(option, value, root, where).length === 0,
        ).length;
        if (fitting !== 1) errors.push(`${where}: matches ${fitting} of oneOf`);
    }
    if (typeof value === "string") {
        if (
            schema.pattern !== undefined &&
            !new RegExp(schema.pattern).test(value)
        ) {
            errors.push(`${where}: does not match ${schema.pattern}`);
        }
        if (schema.minLength !== undefined && value.length < schema.minLength) {
            errors.push(`${where}: too short`);
        }
    }
    if (Array.isArray(value)) {
        if (schema.minItems !== undefined && value.length < schema.minItems) {
            errors.push(`${where}: fewer than ${schema.minItems} items`);
        }
        if (
            schema.uniqueItems === true &&
            new Set(value.map((item) => JSON.stringify(item))).size !==
                value.length
        ) {
            errors.push(`${where}: items are not unique`);
        }
        if (schema.items !== undefined) {
            value.forEach((item, index) =>
                errors.push(
                    ...check(schema.items, item, root, `${where}[${index}]`),
                ),
            );
        }
    }
    if (kind === "object") {
        const object = /** @type {Record<string, unknown>} */ (value);
        for (const key of schema.required ?? []) {
            if (!Object.hasOwn(object, key))
                errors.push(`${where}: lacks ${key}`);
        }
        for (const [key, item] of Object.entries(object)) {
            if (schema.propertyNames !== undefined) {
                errors.push(
                    ...check(
                        schema.propertyNames,
                        key,
                        root,
                        `${where}.${key} (name)`,
                    ),
                );
            }
            if (schema.properties?.[key] !== undefined) {
                errors.push(
                    ...check(
                        schema.properties[key],
                        item,
                        root,
                        `${where}.${key}`,
                    ),
                );
            } else if (typeof schema.additionalProperties === "object") {
                errors.push(
                    ...check(
                        schema.additionalProperties,
                        item,
                        root,
                        `${where}.${key}`,
                    ),
                );
            }
        }
    }

    return errors;
}

/**
 * Builds a small registry the way the build does, with the type-free form.
 *
 * @returns {Promise<import("./build-registry.mjs").RegistryComponentType[]>}
 */
async function builtRegistry() {
    const root = temporaryFolder("schema");
    for (const [folder, tree] of /** @type {const} */ ([
        [
            "react",
            {
                button: 'import { useState } from "react";\nimport { X } from "lucide-react";\nexport function Button() {\n    useState();\n    return <X />;\n}\n',
                dialog: 'import { Button } from "../../button/react/button.js";\nexport function Dialog() {\n    return <Button />;\n}\n',
            },
        ],
        [
            "core",
            {
                button: 'export const buttonDefinition = defineComponent({\n    name: "Button",\n});\n',
                dialog: 'export const dialogDefinition = defineComponent({\n    name: "Dialog",\n    catalog: false,\n});\n',
            },
        ],
    ])) {
        for (const [name, text] of Object.entries(tree)) {
            mkdirSync(path.join(root, name, folder), { recursive: true });
            writeFileSync(
                path.join(
                    root,
                    name,
                    folder,
                    `${name}${folder === "react" ? ".tsx" : "-definition.ts"}`,
                ),
                text,
            );
        }
    }

    return withJavaScript(
        buildRegistry({
            parents: [root],
            framework: "react",
            version: "1.2.3",
            packageVersion: () => "0.5.1",
        }),
    );
}

test("every file the build writes fits registry.schema.json, and the command accepts it", async () => {
    const registry = await builtRegistry();
    const folder = temporaryFolder("schema-out");
    const names = writeRegistry(registry, folder);
    assert.deepEqual(names, ["button.json", "dialog.json", "index.json"]);

    for (const file of names) {
        const value = JSON.parse(readFileSync(path.join(folder, file), "utf8"));
        assert.deepEqual(
            check(registrySchema, value, registrySchema),
            [],
            file,
        );
        assert.equal(
            file === "index.json"
                ? isRegistryIndex(value)
                : isRegistryComponent(
                      value,
                      file.replace(/\.json$/, ""),
                      "1.2.3",
                  ),
            true,
            file,
        );
    }

    // The schema asks for what the command requires of a Component.
    const required = registrySchema.$defs.component.required;
    assert.ok(required.includes("nodes"));
    for (const key of ["type", "definition", "definitionFile"]) {
        assert.ok(registrySchema.$defs.node.required.includes(key), key);
    }
    assert.ok(
        registrySchema.$defs.component.properties.javascript !== undefined,
    );
    assert.equal(registrySchema.$defs.fileList.minItems, 1);
});

test("what the command refuses, the schema refuses too, where a schema can say it", () => {
    const card = registryComponent("card");
    /** Whether the schema of a Component accepts `value`. */
    const valid = (/** @type {unknown} */ value) =>
        check(registrySchema.$defs.component, value, registrySchema).length ===
        0;
    /** A file list of `paths`. */
    const files = (/** @type {string[]} */ ...paths) =>
        paths.map((item) => ({ path: item, text: "x" }));
    assert.equal(valid(card), true);
    const [node] = card.nodes;
    /** `card` with its Node changed. */
    const withNode = (/** @type {object} */ change) => ({
        nodes: [{ ...node, ...change }],
    });

    for (const broken of [
        { typescript: files("con.tsx") },
        { typescript: files("nul") },
        { typescript: files("lpt1.test.ts") },
        { typescript: files("a.") },
        { typescript: files("a-") },
        { typescript: files("A.ts") },
        { typescript: [] },
        { nodes: {} },
        { nodes: undefined },
        withNode({ type: ["Card"] }),
        withNode({ type: "card" }),
        withNode({ component: "cardModule" }),
        withNode({ component: "PageRegistryType" }),
        withNode({ type: "PageRegistryType" }),
        withNode({ definition: ["x"] }),
        withNode({ definition: "class" }),
        withNode({ definition: "delete" }),
        withNode({ definition: "catalog" }),
        withNode({ definition: "a$b" }),
        withNode({ definitionFile: "../x" }),
        withNode({ definitionFile: undefined }),
        withNode({ type: undefined }),
        withNode({ definition: undefined }),
        withNode({ folder: "../x" }),
        { needs: ["card", "card"] },
        { needs: ["../x"] },
        { needs: ["catalog"] },
        { packages: { x: "^1.0.0" } },
        { packages: { x: "latest" } },
        { packages: { "../x": "1.0.0" } },
        { javascript: [] },
        { javascript: files("con.js") },
        { name: "catalog" },
        { name: "components" },
        { helper: "no" },
    ]) {
        const value = { ...card, ...broken };
        assert.equal(valid(value), false, JSON.stringify(broken));
        assert.equal(
            isRegistryComponent(value, value.name, "1.2.3"),
            false,
            JSON.stringify(broken),
        );
    }

    const entry = { name: "a", types: ["A"], helper: false, needs: [] };
    /** Whether the schema of an index accepts `value`. */
    const validIndex = (/** @type {unknown} */ value) =>
        check(registrySchema.$defs.index, value, registrySchema).length === 0;
    for (const broken of [
        { ...entry, name: "catalog" },
        { ...entry, types: ["a"] },
        { ...entry, types: "A" },
        { ...entry, needs: ["b", "b"] },
        { ...entry, needs: ["../x"] },
    ]) {
        assert.equal(validIndex({ version: "1", components: [broken] }), false);
        assert.equal(
            isRegistryIndex({ version: "1", components: [broken] }),
            false,
        );
    }
    assert.equal(validIndex({ version: "1", components: [entry] }), true);
});

test("linen-config.schema.json accepts what init and add write", async () => {
    const root = fixtureApp("next");
    const environment = testEnvironment(fakeRunner().run);
    await runCli(["init"], environment, root);
    const written = JSON.parse(read(root, "linen.config.json"));
    assert.deepEqual(check(configSchema, written, configSchema), []);

    // A record with copied Components in it, and the shared forms.
    const app = appWithRegistry([
        registryComponent("alpha", { needs: ["beta"] }),
        registryComponent("beta", { helper: true }),
    ]);
    await add({ root: app, names: ["alpha"], flags: {}, environment: {} });
    const recorded = JSON.parse(read(app, "linen.config.json"));
    assert.deepEqual(Object.keys(recorded.installed), ["alpha", "beta"]);
    assert.deepEqual(check(configSchema, recorded, configSchema), []);

    const monorepo = fixtureApp("monorepo");
    const shared = path.join(monorepo, "packages", "ui");
    const web = path.join(monorepo, "apps", "web");
    await runCli(["init", "--package"], environment, shared);
    await runCli(["init", "--shared", "../../packages/ui"], environment, web);
    for (const folder of [shared, web]) {
        assert.deepEqual(
            check(
                configSchema,
                JSON.parse(read(folder, "linen.config.json")),
                configSchema,
            ),
            [],
        );
    }

    // And it still refuses a config with no framework.
    assert.notDeepEqual(
        check(configSchema, { ...written, framework: "x" }, configSchema),
        [],
    );
});

test("linen-config.schema.json asks for the plain names the command requires of a record", () => {
    const base = {
        framework: "next",
        typescript: true,
        components: "src/components/ui",
        alias: "@/components/ui",
        css: "a.css",
        registry: "https://x.example",
    };
    /** A config that records `entry` as the copied Component `x`. */
    const record = (/** @type {Record<string, unknown>} */ entry) => ({
        ...base,
        installed: {
            x: { version: "1.2.3", hash: "h", nodes: [], needs: [], ...entry },
        },
    });
    /** Whether the config schema accepts that record. */
    const fits = (/** @type {Record<string, unknown>} */ entry) =>
        check(configSchema, record(entry), configSchema).length === 0;

    const node = {
        type: "X",
        definition: "xDefinition",
        definitionFile: "x-definition",
    };
    /** A record with one Node, changed. */
    const withNode = (/** @type {object} */ change) => ({
        nodes: [{ ...node, ...change }],
    });
    for (const key of ["type", "definition"]) {
        assert.equal(fits(withNode({ [key]: "myType" })), true, key);
        for (const name of ["my-type", "1x", 5]) {
            assert.equal(fits(withNode({ [key]: name })), false, key);
        }
        assert.notEqual(
            configProblem(record(withNode({ [key]: "my-type" }))),
            undefined,
        );
    }
    for (const entry of [
        withNode({ definitionFile: "x definition" }),
        withNode({ folder: "../x" }),
        { needs: ["../x"] },
    ]) {
        assert.equal(fits(entry), false);
        assert.notEqual(configProblem(record(entry)), undefined);
    }
    // A record has every field that `add` writes.
    for (const key of ["version", "hash", "nodes", "needs"]) {
        const config = record({});
        Reflect.deleteProperty(config.installed.x, key);
        assert.deepEqual(check(configSchema, config, configSchema), [
            `$.installed.x: lacks ${key}`,
        ]);
        assert.notEqual(configProblem(config), undefined, key);
    }
    const badName = { ...base, installed: { "../x": record({}).installed.x } };
    assert.notDeepEqual(check(configSchema, badName, configSchema), []);
    assert.notEqual(configProblem(badName), undefined);
    // Nor an alias that is a file path.
    const badAlias = { ...record({}), alias: "@C:/Git/components/ui" };
    assert.notDeepEqual(check(configSchema, badAlias, configSchema), []);
    assert.notEqual(configProblem(badAlias), undefined);
    // A file name and a folder may keep dashes.
    const dashed = withNode({ folder: "x-y" });
    assert.equal(fits(dashed), true);
    assert.equal(configProblem(record(dashed)), undefined);
});
