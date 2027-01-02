import assert from "node:assert/strict";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { runCli } from "./cli.mjs";
import { configProblem, readConfig } from "./config.mjs";
import {
    init,
    plannedConfig,
    tidyPath,
    viteHasAlias,
    withSource,
    withTheme,
} from "./init.mjs";
import {
    editManifest,
    fakeRunner,
    fixtureApp,
    installLibrary,
    read,
    testEnvironment,
    testTheme,
} from "./testing.mjs";
import { presetOf, themePresets, withPreset } from "./theme.mjs";

const schema = JSON.parse(
    read(path.join(import.meta.dirname, ".."), "linen-config.schema.json"),
);

test("init sets a Next.js app up: install, theme and config", () => {
    const root = fixtureApp("next");
    const runner = fakeRunner();
    const result = init({
        root,
        flags: {},
        environment: testEnvironment(runner.run),
    });

    assert.equal(result.ok, true);
    assert.deepEqual(runner.calls, [
        {
            file: "pnpm",
            args: ["add", "--save-exact", "linen-ui@1.2.3"],
            cwd: root,
        },
    ]);
    assert.deepEqual(result.installed, ["linen-ui@1.2.3"]);
    assert.deepEqual(result.changed, [
        "src/app/globals.css",
        "linen.config.json",
    ]);
    assert.equal(
        read(root, "src/app/globals.css"),
        `@import "tailwindcss";\n\nbody {\n    margin: 0;\n}\n\n${testTheme}`,
    );

    const stored = JSON.parse(read(root, "linen.config.json"));
    assert.deepEqual(stored, {
        $schema: "https://registry.linen-ui.com/linen-config.schema.json",
        framework: "next",
        typescript: true,
        components: "src/components/ui",
        alias: "@/components/ui",
        css: "src/app/globals.css",
        registry: "https://registry.linen-ui.com",
        installed: {},
    });
    assert.deepEqual(result.config, stored);
});

test("the config init writes fits the published schema", () => {
    const root = fixtureApp("next");
    init({ root, flags: {}, environment: testEnvironment(fakeRunner().run) });
    const stored = JSON.parse(read(root, "linen.config.json"));

    assert.equal(configProblem(stored), undefined);
    for (const key of Object.keys(stored)) {
        assert.ok(key in schema.properties, `${key} is in the schema`);
    }
    for (const key of schema.required) {
        assert.ok(key in stored, `${key} is written`);
    }
    assert.deepEqual(schema.properties.framework.enum, [
        "next",
        "vite",
        "package",
    ]);
    assert.equal(stored.$schema, schema.$id);
});

test("a second init changes nothing", () => {
    const root = fixtureApp("next");
    init({ root, flags: {}, environment: testEnvironment(fakeRunner().run) });
    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.2.3";
    });
    installLibrary(root, "1.2.3");
    // The theme is the user's own once it is there.
    writeFileSync(
        path.join(root, "src/app/globals.css"),
        read(root, "src/app/globals.css").replace("red", "blue"),
    );
    const before = [
        read(root, "linen.config.json"),
        read(root, "src/app/globals.css"),
    ];

    const runner = fakeRunner();
    const again = init({
        root,
        // A flag does not rewrite a config that is there.
        flags: { components: "elsewhere" },
        environment: testEnvironment(runner.run),
    });

    assert.equal(again.ok, true);
    assert.deepEqual(again.changed, []);
    assert.deepEqual(again.installed, []);
    assert.deepEqual(again.kept, ["src/app/globals.css", "linen.config.json"]);
    assert.deepEqual(runner.calls, []);
    assert.deepEqual(
        [read(root, "linen.config.json"), read(root, "src/app/globals.css")],
        before,
    );
});

test("a workspace or linked library is not installed again", () => {
    for (const range of ["workspace:*", "link:../ui", "file:../ui.tgz"]) {
        const root = fixtureApp("next");
        editManifest(root, (manifest) => {
            manifest.dependencies["linen-ui"] = range;
        });
        const runner = fakeRunner();
        const result = init({
            root,
            flags: {},
            environment: testEnvironment(runner.run),
        });

        assert.equal(result.ok, true);
        assert.deepEqual(runner.calls, []);
    }
});

test("a library from a pnpm catalog is installed only when another version is there", () => {
    for (const range of ["catalog:", "catalog:ui"]) {
        for (const there of ["1.2.3", "1.0.0", undefined]) {
            const root = fixtureApp("next");
            editManifest(root, (manifest) => {
                manifest.dependencies["linen-ui"] = range;
            });
            if (there !== undefined) installLibrary(root, there);
            const runner = fakeRunner();
            const result = init({
                root,
                flags: {},
                environment: testEnvironment(runner.run),
            });

            assert.equal(result.ok, true);
            assert.equal(runner.calls.length, there === "1.2.3" ? 0 : 1);
        }
    }
});

test("an older version of the library is replaced by the running one", () => {
    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.0.0";
    });
    const runner = fakeRunner();
    init({ root, flags: {}, environment: testEnvironment(runner.run) });

    assert.equal(runner.calls.length, 1);
});

test("each missing requirement stops init before any file changes", () => {
    /** @type {[string, (root: string) => void, string][]} */
    const cases = [
        [
            "no package.json",
            (root) => rmSync(path.join(root, "package.json")),
            "No package.json was found",
        ],
        [
            "no next",
            (root) =>
                editManifest(root, (manifest) => {
                    delete manifest.dependencies.next;
                }),
            "This app lists neither next nor vite.",
        ],
        [
            "no app folder",
            (root) => {
                rmSync(path.join(root, "src", "app"), { recursive: true });
                mkdirSync(path.join(root, "src", "styles"));
                writeFileSync(
                    path.join(root, "src", "styles", "globals.css"),
                    "",
                );
            },
            "No src/app folder was found.",
        ],
        [
            "React 18",
            (root) =>
                editManifest(root, (manifest) => {
                    manifest.dependencies.react = "^18.3.1";
                }),
            "This app has react ^18.3.1. It needs React 19.",
        ],
        [
            "no React DOM",
            (root) =>
                editManifest(root, (manifest) => {
                    delete manifest.dependencies["react-dom"];
                }),
            "This app does not list react-dom. It needs React DOM 19.",
        ],
        [
            "Tailwind CSS 3",
            (root) =>
                editManifest(root, (manifest) => {
                    manifest.devDependencies.tailwindcss = "3.4.0";
                }),
            "This app has tailwindcss 3.4.0. It needs Tailwind CSS 4.3 or later.",
        ],
        [
            "no tsconfig and no jsconfig",
            (root) => rmSync(path.join(root, "tsconfig.json")),
            "jsconfig.json has no import alias for the source folder.",
        ],
        [
            "no alias",
            (root) =>
                writeFileSync(
                    path.join(root, "tsconfig.json"),
                    '{ "compilerOptions": { "paths": { "~/*": ["./lib/*"], "x": ["./src/*"], "y/*": "./src/*" } } }',
                ),
            'Add "paths": { "@/*": ["./src/*"] } to compilerOptions.',
        ],
        [
            "no stylesheet",
            (root) => rmSync(path.join(root, "src", "app", "globals.css")),
            "No global stylesheet was found",
        ],
    ];

    for (const [name, breakIt, message] of cases) {
        const root = fixtureApp("next");
        breakIt(root);
        const runner = fakeRunner();
        const result = init({
            root,
            flags: {},
            environment: testEnvironment(runner.run),
        });

        assert.equal(result.ok, false, name);
        assert.ok(
            result.problems.some((problem) => problem.includes(message)),
            `${name}: ${result.problems.join(" | ")}`,
        );
        assert.deepEqual(runner.calls, [], name);
        assert.equal(
            existsSync(path.join(root, "linen.config.json")),
            false,
            name,
        );
    }
});

test("every problem of an app is reported at once", () => {
    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        manifest.dependencies = {};
        manifest.devDependencies = {};
    });
    const result = init({ root, flags: {}, environment: testEnvironment() });

    assert.equal(result.ok, false);
    assert.equal(result.problems.length, 4);
});

test("flags override the Component path, the alias and the stylesheet", () => {
    const root = fixtureApp("next");
    mkdirSync(path.join(root, "styles"));
    writeFileSync(path.join(root, "styles", "main.css"), "body {}\n");
    const result = init({
        root,
        flags: {
            components: ".\\lib\\ui\\",
            alias: "~ui/",
            css: "styles/main.css",
        },
        environment: testEnvironment(fakeRunner().run),
    });

    assert.equal(result.ok, true);
    assert.equal(result.config.components, "lib/ui");
    assert.equal(result.config.alias, "~ui");
    assert.equal(
        read(root, "styles/main.css"),
        `@import "tailwindcss";\n\nbody {}\n\n${testTheme}`,
    );
});

test("a Component path outside the source folder needs an alias", () => {
    const root = fixtureApp("next");
    const result = init({
        root,
        flags: { components: "ui" },
        environment: testEnvironment(fakeRunner().run),
    });

    assert.equal(result.ok, false);
    assert.match(
        result.problems[0],
        /Pass the import path of the Components with --alias/,
    );
});

test("a path that climbs out of the app is refused", () => {
    const root = fixtureApp("next");
    const result = init({
        root,
        flags: { components: "src/../../elsewhere", alias: "@/x" },
        environment: testEnvironment(fakeRunner().run),
    });

    assert.deepEqual(result, {
        ok: false,
        command: "init",
        problems: ["components must be a path inside the app, written with /."],
    });
});

test("a stylesheet named by a flag must exist, and a broken config stops init", () => {
    const root = fixtureApp("next");
    const missing = init({
        root,
        flags: { css: "nope.css" },
        environment: testEnvironment(fakeRunner().run),
    });
    assert.deepEqual(missing.problems, [
        "The stylesheet nope.css was not found.",
    ]);

    writeFileSync(path.join(root, "linen.config.json"), "{ not json");
    const broken = init({ root, flags: {}, environment: testEnvironment() });
    assert.deepEqual(broken.problems, [
        "linen.config.json is not valid JSON. Fix it, then run the command again.",
    ]);
});

test("an install that fails stops init with the command to run", () => {
    const root = fixtureApp("next");
    const result = init({
        root,
        flags: {},
        environment: testEnvironment(fakeRunner(1).run),
    });

    assert.equal(result.ok, false);
    assert.match(
        result.problems[0],
        /"pnpm add --save-exact linen-ui@1\.2\.3" failed/,
    );
    assert.equal(readConfig(root).ok, false);
});

test("an app without a src folder gets its Components at the root", () => {
    const root = fixtureApp("next");
    rmSync(path.join(root, "src"), { recursive: true });
    mkdirSync(path.join(root, "app"));
    writeFileSync(
        path.join(root, "app", "globals.css"),
        "@import 'tailwindcss';",
    );
    writeFileSync(
        path.join(root, "tsconfig.json"),
        '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }',
    );
    const result = init({
        root,
        flags: {},
        environment: testEnvironment(fakeRunner().run),
    });

    assert.equal(result.ok, true);
    assert.equal(result.config.components, "components/ui");
    assert.equal(result.config.alias, "@/components/ui");
    assert.equal(
        read(root, "app/globals.css"),
        `@import 'tailwindcss';\n\n${testTheme}`,
    );
});

test("the theme goes to the end, and in once", () => {
    assert.equal(tidyPath("./a\\b//"), "a/b");

    const environment = testEnvironment();
    const fonts = '@import "tailwindcss";\n@import "./fonts.css";';
    const themed = withTheme(
        `${fonts}\n\n\n  a {}\n\n\n`,
        environment.themeCss,
    );
    assert.equal(themed, `${fonts}\n\n\n  a {}\n\n${testTheme}`);
    assert.equal(withTheme(themed, environment.themeCss), themed);
    assert.equal(
        withTheme("a {}\n", environment.themeCss),
        `@import "tailwindcss";\n\na {}\n\n${testTheme}`,
    );
    const font = '@import url("https://fonts.example/css?family=Inter");\n';
    assert.equal(
        withTheme(`${font}a {}\n`, environment.themeCss),
        `${font}\n@import "tailwindcss";\n\na {}\n\n${testTheme}`,
    );
});

test("the theme of the package is one that init recognises", () => {
    const theme = read(
        path.join(import.meta.dirname, "../../ui-core/styles"),
        "globals.css",
    );
    const css = withTheme('@import "tailwindcss";\n', theme);

    assert.equal(css, theme);
    assert.equal(withTheme(css, theme), css);
});

test("the planned config follows the layout of the app", () => {
    const planned = plannedConfig(
        {
            root: "/app",
            framework: "next",
            typescript: true,
            sourceRoot: "",
            aliasPrefix: "~",
            css: "app/globals.css",
            dependencies: {},
        },
        {},
    );

    assert.equal(planned.ok, true);
    assert.equal(planned.config.alias, "~/components/ui");
});

test("init sets a Vite app up, with the alias from tsconfig.app.json and npm from its lockfile", () => {
    const root = fixtureApp("vite");
    const runner = fakeRunner();
    const result = init({
        root,
        flags: {},
        environment: testEnvironment(runner.run),
    });

    assert.equal(result.ok, true);
    assert.equal(result.config.framework, "vite");
    assert.equal(result.config.components, "src/components/ui");
    assert.equal(result.config.alias, "@/components/ui");
    assert.equal(result.config.css, "src/index.css");
    assert.deepEqual(runner.calls[0].args, [
        "install",
        "--save-exact",
        "linen-ui@1.2.3",
    ]);
    assert.equal(runner.calls[0].file, "npm");
    assert.equal(
        read(root, "src/index.css"),
        `@import "tailwindcss";\n\n${testTheme}`,
    );
    assert.equal(
        configProblem(JSON.parse(read(root, "linen.config.json"))),
        undefined,
    );
});

test("a Vite app without the Tailwind plugin, or without an alias, is stopped with what to add", () => {
    const noPlugin = fixtureApp("vite");
    editManifest(noPlugin, (manifest) => {
        delete manifest.devDependencies["@tailwindcss/vite"];
    });
    assert.deepEqual(
        init({ root: noPlugin, flags: {}, environment: testEnvironment() })
            .problems,
        [
            "This app does not list @tailwindcss/vite. A Vite app needs the Tailwind CSS plugin for Vite.",
        ],
    );

    const noAlias = fixtureApp("vite");
    rmSync(path.join(noAlias, "tsconfig.app.json"));
    assert.match(
        init({ root: noAlias, flags: {}, environment: testEnvironment() })
            .problems[0],
        /in tsconfig\.json or tsconfig\.app\.json, and the same alias to vite\.config\./,
    );

    const noStyles = fixtureApp("vite");
    rmSync(path.join(noStyles, "src", "index.css"));
    assert.match(
        init({ root: noStyles, flags: {}, environment: testEnvironment() })
            .problems[0],
        /No global stylesheet was found \(src\/index\.css or src\/main\.css\)/,
    );
});

test("an app that is neither Next.js nor Vite is named as such", () => {
    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        delete manifest.dependencies.next;
    });

    assert.deepEqual(
        init({ root, flags: {}, environment: testEnvironment() }).problems,
        [
            "This app lists neither next nor vite. The command supports a Next.js app with the App Router and a Vite app with React.",
        ],
    );
});

test("a project without TypeScript is set up from its jsconfig.json", () => {
    const root = fixtureApp("javascript");
    const runner = fakeRunner();
    const result = init({
        root,
        flags: {},
        environment: testEnvironment(runner.run),
    });

    assert.equal(result.ok, true);
    assert.equal(result.config.typescript, false);
    assert.equal(result.config.alias, "@/components/ui");
    assert.equal(runner.calls[0].file, "yarn");
    assert.deepEqual(runner.calls[0].args, [
        "add",
        "--exact",
        "linen-ui@1.2.3",
    ]);
});

test("init --package refuses --shared and --css, each with exit code 1", async () => {
    for (const [flag, value] of /** @type {const} */ ([
        ["--shared", "../x"],
        ["--css", "a.css"],
    ])) {
        const root = fixtureApp("monorepo");
        const shared = path.join(root, "packages", "ui");
        const runner = fakeRunner();
        const outcome = await runCli(
            ["init", "--package", flag, value],
            testEnvironment(runner.run),
            shared,
        );

        assert.equal(outcome.code, 1, flag);
        assert.equal(
            outcome.output,
            `${flag} does not go with --package: a shared package holds only the Components.\n`,
        );
        assert.equal(
            existsSync(path.join(shared, "linen.config.json")),
            false,
            flag,
        );
        assert.deepEqual(runner.calls, [], flag);
    }

    // Two of them are two sentences.
    const root = fixtureApp("monorepo");
    const outcome = await runCli(
        ["init", "--package", "--shared", "../x", "--css", "a.css", "--json"],
        testEnvironment(),
        path.join(root, "packages", "ui"),
    );
    assert.equal(outcome.code, 1);
    assert.deepEqual(JSON.parse(outcome.output).problems, [
        "--shared does not go with --package: a shared package holds only the Components.",
        "--css does not go with --package: a shared package holds only the Components.",
    ]);
});

test("init run again names the flag it ignored, and still succeeds", async () => {
    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.2.3";
    });
    installLibrary(root, "1.2.3");
    const environment = testEnvironment(fakeRunner().run);
    await runCli(["init"], environment, root);

    const again = await runCli(
        [
            "init",
            "--components",
            "src/ui",
            "--alias",
            "@/ui",
            "--css",
            "src/app/globals.css",
        ],
        environment,
        root,
    );
    assert.equal(again.code, 0);
    assert.match(
        again.output,
        /Note: --components src\/ui was ignored: this app is already set up with components "src\/components\/ui"\. To change it, edit linen\.config\.json\./,
    );
    assert.match(again.output, /Note: --alias @\/ui was ignored/);
    // --css names the stylesheet the config already has.
    assert.doesNotMatch(again.output, /--css/);
    assert.match(again.output, /Nothing changed: this app is already set up\./);
    assert.equal(
        JSON.parse(read(root, "linen.config.json")).components,
        "src/components/ui",
    );

    const quiet = await runCli(
        ["init", "--components", "src/components/ui/"],
        environment,
        root,
    );
    assert.doesNotMatch(quiet.output, /ignored/);
});

test("init writes the theme with the stylesheet's own line ending, and keeps a byte order mark", async () => {
    const windowsTheme = testTheme.replaceAll("\n", "\r\n");
    assert.equal(
        withTheme('@import "tailwindcss";\r\nbody {}\r\n', testTheme),
        `@import "tailwindcss";\r\nbody {}\r\n\r\n${windowsTheme}`,
    );
    assert.equal(
        withSource('@import "a";\r\nbody {}\r\n', "../ui"),
        '@import "a";\r\n@source "../ui";\r\nbody {}\r\n',
    );

    const root = fixtureApp("next");
    editManifest(root, (manifest) => {
        manifest.dependencies["linen-ui"] = "1.2.3";
    });
    installLibrary(root, "1.2.3");
    writeFileSync(
        path.join(root, "src/app/globals.css"),
        '\uFEFF@import "tailwindcss";\r\n',
    );
    const outcome = await runCli(
        ["init"],
        testEnvironment(fakeRunner().run),
        root,
    );
    assert.equal(outcome.code, 0);
    assert.equal(
        read(root, "src/app/globals.css"),
        `\uFEFF@import "tailwindcss";\r\n\r\n${windowsTheme}`,
    );

    // The second run recognises the theme.
    const again = await runCli(
        ["init"],
        testEnvironment(fakeRunner().run),
        root,
    );
    assert.match(again.output, /Nothing changed/);
});

test("a Vite app whose config sets no alias gets a note, and one that does gets none", () => {
    const root = fixtureApp("vite");
    writeFileSync(
        path.join(root, "vite.config.ts"),
        'import react from "@vitejs/plugin-react";\nexport default { plugins: [react()] };\n',
    );
    const noted = init({
        root,
        flags: {},
        environment: testEnvironment(fakeRunner().run),
    });

    assert.equal(noted.ok, true);
    assert.match(noted.notes[0], /No alias was found in vite\.config\./);

    // With no Vite config to read, nothing is claimed.
    rmSync(path.join(root, "vite.config.ts"));
    assert.equal(viteHasAlias(root), true);
    for (const extension of ["js", "mjs", "ts", "cjs", "mts", "cts"]) {
        const file = path.join(root, `vite.config.${extension}`);
        for (const [config, has] of /** @type {const} */ ([
            ["export default { plugins: [] };", false],
            ['export default { resolve: { alias: { "@": "/src" } } };', true],
            [
                'import tsconfigPaths from "vite-tsconfig-paths";\nexport default { plugins: [tsconfigPaths()] };',
                true,
            ],
            ["export default { resolve: { tsconfigPaths: true } };", true],
        ])) {
            writeFileSync(file, config);
            assert.equal(viteHasAlias(root), has, `${extension}: ${config}`);
        }
        rmSync(file);
    }
    assert.deepEqual(
        init({
            root: fixtureApp("next"),
            flags: {},
            environment: testEnvironment(fakeRunner().run),
        }).notes,
        [],
    );
});

test("a note is printed on its own line", async () => {
    const root = fixtureApp("vite");
    writeFileSync(path.join(root, "vite.config.ts"), "export default {};\n");
    const outcome = await runCli(
        ["init"],
        testEnvironment(fakeRunner().run),
        root,
    );

    assert.match(
        outcome.output,
        /\nNote: No alias was found in vite\.config\./,
    );
});

test("init runs again when --css named a stylesheet it does not look for", async () => {
    const root = fixtureApp("next");
    const environment = testEnvironment(fakeRunner().run);
    mkdirSync(path.join(root, "styles"));
    writeFileSync(path.join(root, "styles/main.css"), "");
    rmSync(path.join(root, "src/app/globals.css"));

    const first = await runCli(
        ["init", "--css", "styles/main.css"],
        environment,
        root,
    );
    assert.equal(first.code, 0, first.output);

    // An empty stylesheet gets the import of Tailwind CSS too.
    assert.equal(read(root, "styles/main.css"), environment.themeCss);

    // The theme is put back.
    writeFileSync(path.join(root, "styles/main.css"), "");
    const again = await runCli(["init"], environment, root);
    assert.equal(again.code, 0, again.output);
    assert.equal(read(root, "styles/main.css"), environment.themeCss);
});

test("init --package in an app that is set up is named as ignored", async () => {
    const root = fixtureApp("next");
    const environment = testEnvironment(fakeRunner().run);
    await runCli(["init"], environment, root);
    const before = read(root, "linen.config.json");

    const again = await runCli(["init", "--package"], environment, root);
    assert.equal(again.code, 0);
    assert.match(
        again.output,
        /\nNote: --package was ignored: this app is already set up as an app\. To change it, edit linen\.config\.json\.\n$/,
    );
    assert.equal(read(root, "linen.config.json"), before);
});

test("init --shared refuses --components and --alias, which the shared package decides", async () => {
    const root = fixtureApp("next");
    const outcome = await runCli(
        ["init", "--shared", "../ui", "--components", "ui", "--alias", "@/ui"],
        testEnvironment(fakeRunner().run),
        root,
    );

    assert.equal(outcome.code, 1);
    assert.equal(
        outcome.output,
        "--components does not go with --shared: the shared package says where its Components are.\n--alias does not go with --shared: the shared package says where its Components are.\n",
    );
});

test("a --css that cannot work stops init before anything changes", () => {
    const root = fixtureApp("next");
    const before = read(root, "src/app/globals.css");
    const runner = fakeRunner();
    assert.deepEqual(
        init({
            root,
            flags: { css: "src/app" },
            environment: testEnvironment(runner.run),
        }),
        {
            ok: false,
            command: "init",
            problems: ["The stylesheet src/app was not found."],
        },
    );
    assert.deepEqual(runner.calls, []);
    assert.equal(read(root, "src/app/globals.css"), before);
});

test("the shared package's @source line is found in either quotes", () => {
    for (const line of ['@source "../ui";', "@source '../ui';"]) {
        assert.equal(withSource(line, "../ui"), line);
    }
});

test("a line is added after a whole @import, however it is written", () => {
    const wrapped = '@import "tailwindcss" prefix(tw)\n    source("../../some;name/src");\n';
    const font = "@import url(https://fonts.example/css2?family=A:wght@400;700);\n";
    const split = '@import\n  "tailwindcss";\n';
    const source = '@source "../ui";\n';
    const rule = "a { color: red; }\n";

    for (const css of [wrapped, split, font, wrapped + font]) {
        assert.equal(withSource(css + rule, "../ui"), css + source + rule);
    }
    // A comment that begins behind the import stays whole.
    const noted = '@import "tailwindcss"; /* our\n   notes */\n';
    assert.equal(withSource(noted + rule, "../ui"), noted + source + rule);
    // An import in a comment or a string is not one.
    const comment = '/*\n@import "./other.css";\n*/\n';
    assert.equal(
        withSource(wrapped + comment, "../ui"),
        wrapped + source + comment,
    );
    // The last line may lack both its semicolon and its line break.
    assert.equal(
        withSource('@import "tailwindcss"', "../ui"),
        `@import "tailwindcss"\n${source}`,
    );
});

test("an --alias that a shell turned into a file path stops init before anything changes", async () => {
    const root = fixtureApp("next");
    writeFileSync(path.join(root, "tsconfig.json"), "{}");
    const css = read(root, "src/app/globals.css");
    const runner = fakeRunner();

    const outcome = await runCli(
        ["init", "--alias", "@C:/Program Files/Git/components/ui"],
        testEnvironment(runner.run),
        root,
    );

    assert.equal(outcome.code, 1);
    assert.equal(
        outcome.output,
        'alias must be an import path, such as @/components/ui, and not "@C:/Program Files/Git/components/ui".\n',
    );
    assert.equal(runner.calls.length, 0);
    assert.equal(read(root, "src/app/globals.css"), css);
    assert.equal(existsSync(path.join(root, "linen.config.json")), false);
});

test("a library that is listed and not in node_modules at that version is installed", () => {
    for (const there of [undefined, "1.0.0"]) {
        const root = fixtureApp("next");
        editManifest(root, (manifest) => {
            manifest.dependencies["linen-ui"] = "1.2.3";
        });
        if (there !== undefined) installLibrary(root, there);
        const runner = fakeRunner();

        const result = init({
            root,
            flags: {},
            environment: testEnvironment(runner.run),
        });
        assert.deepEqual(result.installed, ["linen-ui@1.2.3"]);
        assert.equal(runner.calls.length, 1);
    }
});

test("init --theme puts a preset into the stylesheet, and keeps one that was edited", async () => {
    const root = fixtureApp("next");
    const file = "src/app/globals.css";
    const environment = testEnvironment(fakeRunner().run);
    const run = (/** @type {string} */ theme) =>
        runCli(["init", "--theme", theme], environment, root);

    const wrong = await run("nope");
    assert.equal(wrong.code, 1);
    assert.match(wrong.output, /^"nope" is not a theme code or a preset\./);
    assert.equal(existsSync(path.join(root, "linen.config.json")), false);

    assert.equal((await run("ocean")).code, 0);
    const css = read(root, file);
    assert.ok(css.includes(testTheme));
    assert.deepEqual(presetOf(css), { code: "a3jh20", edited: false });

    // An app that is set up gets another preset.
    assert.equal((await run("a1ln20")).code, 0);
    assert.equal(presetOf(read(root, file))?.code, "a1ln20");

    const edited = read(root, file).replace(
        "--primary: ",
        "--primary: red; --x: ",
    );
    writeFileSync(path.join(root, file), edited);
    const kept = await run("ocean");
    assert.equal(kept.code, 0);
    assert.match(
        kept.output,
        /\nNote: The theme preset in src\/app\/globals\.css was edited, so it was kept\. Use "theme" with --overwrite to replace it\.\n/,
    );
    assert.equal(read(root, file), edited);
});

test("a shared package takes no theme, from init or from theme", async () => {
    const shared = path.join(fixtureApp("monorepo"), "packages", "ui");
    const environment = testEnvironment(fakeRunner().run);

    assert.deepEqual(
        await runCli(
            ["init", "--package", "--theme", "ocean"],
            environment,
            shared,
        ),
        {
            code: 1,
            output: "--theme does not go with --package: a shared package has no stylesheet.\n",
        },
    );
    assert.equal(existsSync(path.join(shared, "linen.config.json")), false);

    await runCli(["init", "--package"], environment, shared);
    assert.deepEqual(await runCli(["theme", "ocean"], environment, shared), {
        code: 1,
        output: "A shared package has no stylesheet. Run this in the app that uses it.\n",
    });
});

test("a theme that is put back goes above the preset, so the preset still wins", () => {
    const { themeCss } = testEnvironment();
    const themed = withPreset(
        withTheme('@import "tailwindcss";\n', themeCss),
        /** @type {any} */ (themePresets["ocean"]),
    );

    assert.equal(withTheme(themed.replace(testTheme, ""), themeCss), themed);
    assert.equal(
        withTheme(
            themed.replace(testTheme, "").replaceAll("\n", "\r\n"),
            themeCss,
        ),
        themed.replaceAll("\n", "\r\n"),
    );
});
