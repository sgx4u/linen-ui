import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import test from "node:test";

const require = createRequire(import.meta.url);
const packageDirectory = import.meta.dirname;
const manifest = JSON.parse(
    readFileSync(path.join(packageDirectory, "package.json"), "utf8"),
);

const subpaths = ["behaviors", "definitions", "page", "agent"];
const entryKeys = [".", ...subpaths.map((name) => `./${name}`), "./react"];

const reactNames = [
    "Part",
    "Slot",
    "focusedElement",
    "fromServer",
    "holdsVisibleFocus",
    "isAnchorChild",
    "isDrawn",
    "layerStack",
    "listenOnPage",
    "lockScroll",
    "nameOf",
    "numberIn",
    "optionsOf",
    "renderPage",
    "safeUrl",
    "scrollInside",
    "textBefore",
    "useCopy",
    "useEffects",
    "useFormReset",
    "useFormValue",
    "useHover",
    "useOverflow",
    "usePointerFocus",
    "usePopup",
    "usePress",
    "useSwipe",
    "useValue",
    "wordsOr",
];

test("is public and MIT, with types-first exports and no publish config", () => {
    assert.equal(manifest.name, "linen-ui");
    assert.equal(Object.hasOwn(manifest, "private"), false);
    assert.equal(manifest.license, "MIT");
    assert.equal(manifest.sideEffects, false);
    assert.equal(Object.hasOwn(manifest, "publishConfig"), false);
    assert.deepEqual(Object.keys(manifest.exports), [
        ".",
        ...subpaths.map((name) => `./${name}`),
        "./react",
        "./effects/beam",
        "./effects/bounce",
        "./effects/confetti",
        "./effects/glow",
        "./effects/magnet",
        "./effects/ripple",
        "./effects/shine",
        "./effects/spotlight",
        "./effects/squish",
        "./effects/stagger",
        "./effects/tilt",
        "./package.json",
    ]);

    for (const key of entryKeys) {
        // No condition names the source: it is in the sibling folders, and an
        // exports target cannot leave the package.
        assert.deepEqual(Object.keys(manifest.exports[key]), [
            "import",
            "require",
        ]);
        assert.deepEqual(Object.keys(manifest.exports[key].import), [
            "types",
            "default",
        ]);
        assert.deepEqual(Object.keys(manifest.exports[key].require), [
            "types",
            "default",
        ]);
    }
});

test("takes React only as an optional peer dependency", () => {
    assert.deepEqual(
        Object.keys(manifest.dependencies).filter(
            (name) => !name.startsWith("@sgx4u/"),
        ),
        [],
        "no runtime dependency from outside the toolkit",
    );
    assert.deepEqual(Object.keys(manifest.peerDependencies).sort(), [
        "react",
        "react-dom",
    ]);
    // Every React 19 is supported, not only the one the workspace installs.
    assert.deepEqual(manifest.peerDependencies, {
        react: "^19.0.0",
        "react-dom": "^19.0.0",
    });
    assert.deepEqual(manifest.peerDependenciesMeta, {
        react: { optional: true },
        "react-dom": { optional: true },
    });
    assert.equal(
        Object.hasOwn(manifest.devDependencies, "@linen-ui/react"),
        false,
    );
});

test("built exports resolve types and code", async () => {
    const resolvedImport = import.meta.resolve("linen-ui");
    assert.match(resolvedImport, /\/dist\/index\.js$/);

    const imported = await import(resolvedImport);

    assert.deepEqual(Object.keys(imported).sort(), [
        "DefinitionError",
        "PageError",
        "applyBatch",
        "applyScript",
        "callPageAgentTool",
        "classNameOf",
        "cn",
        "conformanceOf",
        "coverElement",
        "createChangePipeline",
        "createLayerStack",
        "createPageDocument",
        "createPageHistory",
        "createTypeahead",
        "defineBehavior",
        "defineComponent",
        "dismiss",
        "flattenedParent",
        "focusByKey",
        "focusFirst",
        "focusStopByKey",
        "focusTrap",
        "focusableSelector",
        "followAnchor",
        "indexOfKey",
        "isComposingKey",
        "isDrawn",
        "isPreventedByPage",
        "isRtl",
        "isShadowRoot",
        "isUnsafeUrl",
        "keepsDrag",
        "matchesKey",
        "missingPartComponents",
        "pageAgentPrompt",
        "pageAgentTools",
        "pageCatalog",
        "pageComponent",
        "pageDocumentProblem",
        "placeLayer",
        "press",
        "preventAsBehavior",
        "redoBatch",
        "requestDismiss",
        "rethrowLater",
        "scriptGrammar",
        "scrollOffsetOfIndex",
        "searchOptions",
        "undoBatch",
        "visibleWindow",
        "watchPointerFocus",
    ]);

    const resolvedRequire = require.resolve("linen-ui");
    assert.match(resolvedRequire, /[/\\]dist[/\\]index\.cjs$/);
    require("linen-ui");

    assert.equal(
        existsSync(path.join(packageDirectory, "dist", "index.d.ts")),
        true,
    );

    assert.equal(
        existsSync(path.join(packageDirectory, "dist", "index.d.cts")),
        true,
    );
});

test("each of the four module subpaths resolves, and together they hold the root exports", async () => {
    const root = await import("linen-ui");
    const subpathNames = [];

    for (const name of subpaths) {
        const resolved = import.meta.resolve(`linen-ui/${name}`);
        assert.ok(resolved.endsWith(`/dist/${name}.js`), resolved);

        const imported = await import(resolved);
        const required = require(`linen-ui/${name}`);

        assert.deepEqual(
            Object.keys(required).sort(),
            Object.keys(imported).sort(),
        );
        assert.ok(Object.keys(imported).length > 0, name);
        subpathNames.push(...Object.keys(imported));

        for (const extension of [".d.ts", ".d.cts"]) {
            assert.equal(
                existsSync(
                    path.join(packageDirectory, "dist", name + extension),
                ),
                true,
            );
        }
    }

    assert.deepEqual(subpathNames.sort(), Object.keys(root).sort());
});

test("the Definitions are not something an app can import from the package", async () => {
    // They are in packages/ui-components. An app gets one by Copy-in.
    assert.equal(Object.hasOwn(manifest.exports, "./components"), false);
    assert.throws(() => import.meta.resolve("linen-ui/components"));
    assert.throws(() => require("linen-ui/components"));

    const root = await import("linen-ui");
    assert.equal(Object.hasOwn(root, "buttonDefinition"), false);

    for (const extension of [".js", ".cjs", ".d.ts", ".d.cts"]) {
        assert.equal(
            existsSync(
                path.join(packageDirectory, "dist", "components" + extension),
            ),
            false,
        );
    }
});

test("the react subpath resolves in ESM and CommonJS with types", () => {
    const resolved = import.meta.resolve("linen-ui/react");
    assert.ok(resolved.endsWith("/dist/react.js"), resolved);
    assert.match(
        require.resolve("linen-ui/react"),
        /[/\\]dist[/\\]react\.cjs$/,
    );

    for (const extension of [".d.ts", ".d.cts"]) {
        assert.equal(
            existsSync(
                path.join(packageDirectory, "dist", "react" + extension),
            ),
            true,
        );
    }
});

test("the linen-ui/react entry exports exactly the expected names", async () => {
    // The Definitions are not in this entry: an app gets one by Copy-in.
    const imported = await import("linen-ui/react");
    const required = require("linen-ui/react");

    assert.deepEqual(Object.keys(imported).sort(), reactNames);
    assert.deepEqual(Object.keys(required).sort(), reactNames);
});

test("importing the linen-ui/react entry reads no browser global at load", () => {
    const distUrl = import.meta
        .resolve("linen-ui/react")
        .replace(/react\.js$/, "");
    const script = `
        const reads = [];
        for (const name of [
            "window",
            "document",
            "self",
            "navigator",
            "location",
            "localStorage",
            "sessionStorage",
            "matchMedia",
            "requestAnimationFrame",
            "HTMLElement",
            "Element",
            "Node",
        ]) {
            Object.defineProperty(globalThis, name, {
                configurable: true,
                get() {
                    reads.push(name + " " + new Error().stack);
                    return undefined;
                },
            });
        }
        await import(${JSON.stringify(distUrl + "react.js")});
        const own = reads.filter((read) => read.includes(${JSON.stringify(distUrl)}));
        if (own.length > 0) {
            console.error(own.join("\\n"));
            process.exit(1);
        }
    `;
    const result = spawnSync(
        process.execPath,
        ["--input-type=module", "--eval", script],
        { encoding: "utf8" },
    );

    assert.equal(result.status, 0, result.stderr);
});

test("the package ships the theme, for the command to copy into an app", () => {
    const css = readFileSync(
        path.join(packageDirectory, "dist", "styles", "globals.css"),
        "utf8",
    );

    assert.match(css, /^@import "tailwindcss";\n\n@custom-variant dark /);
    assert.match(css, /:root \{/);
    assert.match(css, /\.dark \{/);
    // The command knows by it that a stylesheet has the theme.
    assert.equal(css.split("--color-primary-accent:").length, 2);
});
