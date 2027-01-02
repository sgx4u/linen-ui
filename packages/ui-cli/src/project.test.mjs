import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { runCli } from "./cli.mjs";
import { readConfig } from "./config.mjs";
import {
    aliasFrom,
    compilerOptionsOf,
    inspectPackage,
    inspectProject,
    majorOf,
    readJson,
    readJsonFile,
} from "./project.mjs";
import {
    editManifest,
    fakeRunner,
    fixtureApp,
    read,
    testEnvironment,
} from "./testing.mjs";

/**
 * Runs `init` in an app.
 *
 * @param {string} root
 * @param {string[]} [flags]
 */
function init(root, flags = []) {
    return runCli(
        ["init", "--json", ...flags],
        testEnvironment(fakeRunner().run),
        root,
    );
}

/**
 * Writes `value` as JSON to a file of the app, making its folders.
 *
 * @param {string} root
 * @param {string} file
 * @param {unknown} value
 */
function writeJson(root, file, value) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), JSON.stringify(value));
}

test("a JSON file that is missing is read as nothing", async () => {
    assert.equal(
        readJson(path.join(tmpdir(), "linen-no-such-file.json")),
        undefined,
    );
});

test("the alias and a version's major are read from what the app says", async () => {
    assert.equal(majorOf("^19.3.1"), 19);
    assert.equal(majorOf("19.x"), 19);
    // The highest of several, and no limit for an open range.
    assert.equal(majorOf("^18.0.0 || ^19.0.0"), 19);
    assert.equal(majorOf("^19 || ^18"), 19);
    assert.equal(majorOf(">=18"), Infinity);
    assert.equal(majorOf("^17 || >=18"), Infinity);
    assert.equal(majorOf(">=18 <19"), 18);
    assert.equal(majorOf(">=18 <20"), 19);
    assert.equal(majorOf(">=18.0.0 <20.0.0"), 19);
    assert.equal(majorOf(">=16.8.0 <=19"), 19);
    assert.equal(majorOf(">=18 <19.2.0"), 19);
    assert.equal(majorOf("18 - 19"), 19);
    assert.equal(majorOf("19.0.0-rc.1"), 19);
    assert.equal(majorOf("catalog:next15"), undefined);
    assert.equal(majorOf("latest"), undefined);
    assert.equal(majorOf("workspace:*"), undefined);

    const root = path.resolve("app");
    for (const [paths, sourceRoot, alias] of /** @type {const} */ ([
        [{ "@/*": ["./src/*"] }, "src", "@"],
        [{ "~/*": ["*"] }, "", "~"],
        [{ "@/*": [1, "src/*"] }, "src", "@"],
        [{ "@/*": ["./lib/*"] }, "src", undefined],
        [undefined, "src", undefined],
    ])) {
        assert.equal(
            aliasFrom({ paths, pathsDir: root }, root, sourceRoot),
            alias,
            JSON.stringify(paths),
        );
    }
});

test("an app that allows several versions of React is set up", async () => {
    for (const range of ["^18.0.0 || ^19.0.0", ">=18"]) {
        const root = fixtureApp("next");
        editManifest(root, (manifest) => {
            manifest.dependencies.react = range;
        });
        assert.equal((await init(root)).code, 0, range);
    }
});

test("--alias names the import path when tsconfig has no paths", async () => {
    const root = fixtureApp("next");
    writeJson(root, "tsconfig.json", { compilerOptions: { strict: true } });

    const refused = await init(root);
    assert.equal(refused.code, 1);
    assert.match(JSON.parse(refused.output).problems[0], /has no import alias/);
    assert.match(JSON.parse(refused.output).problems[0], /--alias/);

    const outcome = await init(root, ["--alias", "@/components/ui"]);
    assert.equal(outcome.code, 0, outcome.output);
    assert.equal(JSON.parse(outcome.output).config.alias, "@/components/ui");
    assert.equal(
        inspectProject(root, undefined, "@/c").ok &&
            inspectProject(root, undefined, "@/c").project.aliasPrefix,
        "@/c",
    );
});

test("a relative extends is followed, and a cycle or a missing file is not an error", async () => {
    const root = fixtureApp("next");
    writeJson(root, "tsconfig.json", { extends: "./config/base" });
    writeJson(root, "config/base.json", {
        extends: "../tsconfig.json",
        compilerOptions: { paths: { "@/*": ["../src/*"] } },
    });

    // The path is relative to the file that wrote it, and the cycle ends.
    const outcome = await init(root);
    assert.equal(outcome.code, 0, outcome.output);
    assert.equal(JSON.parse(outcome.output).config.alias, "@/components/ui");

    const lost = fixtureApp("next");
    writeJson(lost, "tsconfig.json", { extends: "./missing.json" });
    const failed = await init(lost);
    assert.equal(failed.code, 1);
    assert.match(JSON.parse(failed.output).problems[0], /has no import alias/);

    // A package name is not followed, an array is.
    const many = fixtureApp("next");
    writeJson(many, "tsconfig.json", {
        extends: ["@tsconfig/next", "./a.json", "./b.json"],
    });
    writeJson(many, "a.json", {
        compilerOptions: { paths: { "x/*": ["./y"] } },
    });
    writeJson(many, "b.json", {
        compilerOptions: { paths: { "~/*": ["./src/*"] } },
    });
    assert.equal((await init(many)).code, 0);
    assert.equal(
        JSON.parse(read(many, "linen.config.json")).alias,
        "~/components/ui",
    );

    assert.deepEqual(compilerOptionsOf(path.join(root, "nothing.json")), {});
});

test("baseUrl decides where the targets of paths start", async () => {
    const root = fixtureApp("next");
    writeJson(root, "tsconfig.json", {
        compilerOptions: { baseUrl: "src", paths: { "@/*": ["*"] } },
    });
    const outcome = await init(root);
    assert.equal(outcome.code, 0, outcome.output);
    assert.equal(JSON.parse(outcome.output).config.alias, "@/components/ui");

    // Without baseUrl the same target is the app's root, not src.
    assert.equal(
        aliasFrom({ paths: { "@/*": ["*"] }, pathsDir: root }, root, "src"),
        undefined,
    );
    assert.equal(
        aliasFrom({ paths: { "@/*": ["*"] }, pathsDir: root }, root, ""),
        "@",
    );
});

test("a Next.js app with app/ at the root and an unrelated src/ folder is set up", async () => {
    const root = fixtureApp("next");
    rmSync(path.join(root, "src", "app"), { recursive: true });
    mkdirSync(path.join(root, "app"));
    writeFileSync(
        path.join(root, "app", "globals.css"),
        '@import "tailwindcss";\n',
    );
    writeFileSync(path.join(root, "app", "layout.tsx"), "export default 1;\n");
    writeFileSync(path.join(root, "src", "util.ts"), "export {};\n");
    writeJson(root, "tsconfig.json", {
        compilerOptions: { paths: { "@/*": ["./*"] } },
    });

    const outcome = await init(root);
    assert.equal(outcome.code, 0, outcome.output);
    const { config } = JSON.parse(outcome.output);
    assert.equal(config.components, "components/ui");
    assert.equal(config.alias, "@/components/ui");
    assert.equal(config.css, "app/globals.css");

    // A src folder with no app anywhere still names src/app.
    const none = fixtureApp("next");
    rmSync(path.join(none, "src", "app"), { recursive: true });
    const failed = inspectProject(none);
    assert.equal(failed.ok, false);
    assert.match(
        /** @type {{ problems: string[] }} */ (failed).problems.join("\n"),
        /No src\/app folder was found/,
    );
});

test("a byte order mark does not break package.json, tsconfig.json, linen.config.json or the stylesheet", async () => {
    const root = fixtureApp("next");
    for (const file of ["package.json", "tsconfig.json"]) {
        writeFileSync(path.join(root, file), `\uFEFF${read(root, file)}`);
    }
    const outcome = await init(root);
    assert.equal(outcome.code, 0, outcome.output);

    writeFileSync(
        path.join(root, "linen.config.json"),
        `\uFEFF${read(root, "linen.config.json")}`,
    );
    assert.equal(readConfig(root).ok, true);
    const again = await runCli(["list", "--json"], testEnvironment(), root);
    assert.doesNotMatch(again.output, /not valid JSON/);

    assert.equal(
        inspectPackage(
            (() => {
                const shared = fixtureApp("monorepo");
                const folder = path.join(shared, "packages", "ui");
                writeFileSync(
                    path.join(folder, "package.json"),
                    `\uFEFF${read(folder, "package.json")}`,
                );

                return folder;
            })(),
        ).ok,
        true,
    );
});

test("a missing JSON file and one that is not valid are told apart", async () => {
    const root = fixtureApp("next");
    assert.equal(
        /** @type {{ reason: string }} */ (
            readJsonFile(path.join(root, "nothing.json"))
        ).reason,
        "missing",
    );

    writeFileSync(path.join(root, "package.json"), "{ not json");
    const broken = inspectProject(root);
    assert.equal(broken.ok, false);
    assert.match(
        /** @type {{ problems: string[] }} */ (broken).problems[0] ?? "",
        /The package\.json in .* is not valid JSON/,
    );

    rmSync(path.join(root, "package.json"));
    assert.match(
        /** @type {{ problems: string[] }} */ (inspectProject(root))
            .problems[0] ?? "",
        /^No package\.json was found in/,
    );

    const ts = fixtureApp("next");
    writeFileSync(path.join(ts, "tsconfig.json"), "{ nope");
    const invalid = await init(ts);
    assert.equal(invalid.code, 1);
    assert.match(
        JSON.parse(invalid.output).problems.join("\n"),
        /tsconfig\.json is not valid JSON/,
    );
    // It is not mistaken for a project without TypeScript.
    assert.doesNotMatch(invalid.output, /jsconfig/);

    editManifest(ts, () => {});
    const shared = fixtureApp("monorepo");
    const folder = path.join(shared, "packages", "ui");
    writeFileSync(path.join(folder, "tsconfig.json"), "{ nope");
    assert.match(
        /** @type {{ problems: string[] }} */ (inspectPackage(folder))
            .problems[0] ?? "",
        /tsconfig\.json is not valid JSON/,
    );
});

test("the stylesheet is recorded under the name it has on disk", () => {
    const root = fixtureApp("vite");
    rmSync(path.join(root, "src/index.css"));
    writeFileSync(path.join(root, "src/App.css"), "");
    const inspected = inspectProject(root);

    assert.ok(inspected.ok);
    assert.equal(inspected.project.css, "src/App.css");
});

test("a broken tsconfig.app.json or extended file is named, not a missing alias", () => {
    const vite = fixtureApp("vite");
    writeFileSync(path.join(vite, "tsconfig.app.json"), "{ }}");
    const next = fixtureApp("next");
    writeJson(next, "tsconfig.json", { extends: "./config/base.json" });
    mkdirSync(path.join(next, "config"));
    writeFileSync(path.join(next, "config/base.json"), "{");

    for (const [root, file] of /** @type {const} */ ([
        [vite, "tsconfig.app.json"],
        [next, "config/base.json"],
    ])) {
        assert.deepEqual(inspectProject(root), {
            ok: false,
            problems: [
                `${file} is not valid JSON. Fix it, then run the command again.`,
            ],
        });
    }
});

test("every place the manual names for a global stylesheet is looked in", () => {
    const places = {
        next: [
            "app/globals.css",
            "src/app/globals.css",
            "app/global.css",
            "src/app/global.css",
            "styles/globals.css",
            "src/styles/globals.css",
        ],
        vite: [
            "src/index.css",
            "src/main.css",
            "src/app.css",
            "src/App.css",
            "src/styles.css",
            "src/style.css",
        ],
    };

    for (const [fixture, files] of Object.entries(places)) {
        for (const file of files) {
            const root = fixtureApp(fixture);
            for (const css of ["src/app/globals.css", "src/index.css"]) {
                rmSync(path.join(root, css), { force: true });
            }
            mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
            writeFileSync(path.join(root, file), "");

            const result = inspectProject(root, undefined, "@/components/ui");
            assert.equal(result.ok && result.project.css, file);
        }
    }
});

test("an installed Tailwind CSS that is too old is refused, and so is its plugin", () => {
    const root = fixtureApp("next");
    /** Installs a package of Tailwind CSS. */
    const install = (
        /** @type {string} */ name,
        /** @type {string} */ version,
    ) => {
        const folder = path.join(root, "node_modules", name);
        mkdirSync(folder, { recursive: true });
        writeFileSync(
            path.join(folder, "package.json"),
            JSON.stringify({ name, version }),
        );
    };
    install("tailwindcss", "4.3.0");
    install("@tailwindcss/postcss", "4.10.0");
    // The app does not list it, so it does not count.
    install("@tailwindcss/vite", "4.0.0");
    assert.equal(inspectProject(root).ok, true);

    install("tailwindcss", "4.1.18");
    install("@tailwindcss/postcss", "4.2.4");
    assert.deepEqual(inspectProject(root), {
        ok: false,
        problems: [
            "This app has tailwindcss 4.1.18 installed. It needs Tailwind CSS 4.3 or later.",
            "This app has @tailwindcss/postcss 4.2.4 installed. It needs Tailwind CSS 4.3 or later.",
        ],
    });
});
