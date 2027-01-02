import assert from "node:assert/strict";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { doctor } from "./commands.mjs";
import { configProblem } from "./config.mjs";
import { withSource } from "./init.mjs";
import {
    editManifest,
    fakeRunner,
    fixtureApp,
    installLibrary,
    localRegistry,
    read,
    registryComponent,
    testEnvironment,
    testTheme,
    runCliWithoutNote as runCli,
} from "./testing.mjs";

const button = registryComponent("button", {
    packages: { "lucide-react": "0.5.1" },
});
const dialog = registryComponent("dialog", {
    needs: ["button"],
    typescript: [
        {
            path: "dialog.tsx",
            text: 'import { button } from "@@linen-components/button";\nexport const dialog = button;\n',
        },
        {
            path: "dialog-definition.ts",
            text: 'export const dialogDefinition = { name: "dialog" };\n',
        },
        { path: "index.ts", text: 'export * from "./dialog";\n' },
    ],
});

/**
 * A workspace whose shared package and app are both set up, with a test
 * registry and the library installed at the workspace root.
 *
 * @returns {Promise<{ root: string, app: string, shared: string, runner: ReturnType<typeof fakeRunner>, environment: ReturnType<typeof testEnvironment> }>}
 */
async function workspace() {
    const root = fixtureApp("monorepo");
    const app = path.join(root, "apps", "web");
    const shared = path.join(root, "packages", "ui");
    const runner = fakeRunner();
    const environment = testEnvironment(runner.run);

    assert.equal(
        (await runCli(["init", "--package"], environment, shared)).code,
        0,
    );
    assert.equal(
        (
            await runCli(
                ["init", "--shared", "../../packages/ui"],
                environment,
                app,
            )
        ).code,
        0,
    );
    installLibrary(root, "1.2.3");

    const config = JSON.parse(read(shared, "linen.config.json"));
    writeFileSync(
        path.join(shared, "linen.config.json"),
        JSON.stringify({
            ...config,
            registry: localRegistry([button, dialog]),
        }),
    );
    runner.calls.length = 0;

    return { root, app, shared, runner, environment };
}

test("init sets a shared package and an app of a workspace up", async () => {
    const { app, shared } = await workspace();
    const packageConfig = JSON.parse(read(shared, "linen.config.json"));
    const appConfig = JSON.parse(read(app, "linen.config.json"));

    assert.equal(packageConfig.framework, "package");
    assert.equal(packageConfig.components, "src/components/ui");
    // Components of one package import each other as sibling folders.
    assert.equal(packageConfig.alias, "..");
    assert.equal("css" in packageConfig, false);
    assert.equal(configProblem(packageConfig), undefined);

    assert.deepEqual(appConfig, {
        $schema: "https://registry.linen-ui.com/linen-config.schema.json",
        framework: "next",
        typescript: true,
        shared: "../../packages/ui",
        css: "src/app/globals.css",
        registry: "https://registry.linen-ui.com",
        installed: {},
    });
    assert.equal(configProblem(appConfig), undefined);
    assert.ok(read(app, "src/app/globals.css").includes(testTheme));
});

test("the library is installed into both, with the workspace's package manager", async () => {
    const root = fixtureApp("monorepo");
    const app = path.join(root, "apps", "web");
    const shared = path.join(root, "packages", "ui");
    const runner = fakeRunner();
    const environment = testEnvironment(runner.run);

    await runCli(["init", "--package"], environment, shared);
    await runCli(["init", "--shared", "../../packages/ui"], environment, app);

    assert.deepEqual(runner.calls, [
        {
            file: "pnpm",
            args: ["add", "--save-exact", "linen-ui@1.2.3"],
            cwd: shared,
        },
        {
            file: "pnpm",
            args: ["add", "--save-exact", "linen-ui@1.2.3"],
            cwd: app,
        },
    ]);
});

test("add from the app writes into the shared package and installs there", async () => {
    const { app, shared, runner, environment } = await workspace();
    const outcome = await runCli(["add", "dialog", "--json"], environment, app);
    const result = JSON.parse(outcome.output);

    assert.equal(outcome.code, 0);
    assert.deepEqual(result.added, ["button", "dialog"]);
    assert.deepEqual(runner.calls, [
        {
            file: "pnpm",
            args: ["add", "--save-exact", "lucide-react@0.5.1"],
            cwd: shared,
        },
    ]);
    assert.equal(
        read(shared, "src/components/ui/dialog/dialog.tsx"),
        'import { button } from "../button";\nexport const dialog = button;\n',
    );
    assert.equal(
        existsSync(path.join(shared, "src/components/ui/catalog.ts")),
        true,
    );
    assert.equal(existsSync(path.join(app, "src", "components")), false);
    assert.deepEqual(
        Object.keys(JSON.parse(read(shared, "linen.config.json")).installed),
        ["button", "dialog"],
    );
    assert.deepEqual(JSON.parse(read(app, "linen.config.json")).installed, {});
});

test("every command works from the app and from the shared package", async () => {
    const { app, shared, environment } = await workspace();

    assert.equal(
        (await runCli(["add", "button"], environment, shared)).code,
        0,
    );
    assert.equal(
        (await runCli(["list"], environment, app)).output,
        "button  current\ndialog\n",
    );
    assert.equal(
        (await runCli(["diff"], environment, app)).output,
        "button: current\n",
    );
    assert.equal(
        (await runCli(["update"], environment, app)).output,
        "Everything is current.\n",
    );
    assert.equal(
        (await runCli(["doctor"], environment, app)).output,
        "Nothing is wrong.\n",
    );
    assert.equal(
        (await runCli(["doctor"], environment, shared)).output,
        "Nothing is wrong.\n",
    );
    assert.equal(
        (await runCli(["remove", "button"], environment, app)).output,
        "Removed button\n",
    );
    assert.equal(
        existsSync(path.join(shared, "src/components/ui/button")),
        false,
    );
});

test("docs imports a Component by the name of the shared package", async () => {
    const { app, shared, environment } = await workspace();

    for (const folder of [app, shared]) {
        const { output } = await runCli(
            ["docs", "button"],
            environment,
            folder,
        );
        assert.match(output, / from "@workspace\/ui\/components\/button";/);
    }

    const manifest = JSON.parse(read(shared, "package.json"));
    delete manifest.name;
    writeFileSync(path.join(shared, "package.json"), JSON.stringify(manifest));
    assert.match(
        (await runCli(["docs", "button"], environment, shared)).output,
        / from "ui\/components\/button";/,
    );
});

test("an app whose shared package is not set up is told what to run", async () => {
    const root = fixtureApp("monorepo");
    const app = path.join(root, "apps", "web");
    const environment = testEnvironment(fakeRunner().run);

    const early = await runCli(
        ["init", "--shared", "../../packages/ui"],
        environment,
        app,
    );
    assert.equal(early.code, 1);
    assert.equal(
        early.output,
        '../../packages/ui is not set up as a shared package. Create the package, then run "npx linen-ui init --package" in it.\n',
    );
    assert.equal(existsSync(path.join(app, "linen.config.json")), false);

    const { app: ready, shared } = await workspace();
    rmSync(path.join(shared, "linen.config.json"));
    const message = '../../packages/ui, which linen.config.json names as the shared package, is not set up. Run "npx linen-ui init --package" in it.\n';

    assert.equal(
        (await runCli(["add", "button"], environment, ready)).output,
        message,
    );
    assert.equal(
        (await runCli(["doctor"], environment, ready)).output,
        message,
    );
    assert.equal((await runCli(["doctor"], environment, ready)).code, 1);
});

test("a shared package needs a name, React 19, React DOM 19 and a tsconfig", async () => {
    const root = fixtureApp("monorepo");
    const shared = path.join(root, "packages", "ui");
    writeFileSync(
        path.join(shared, "package.json"),
        JSON.stringify({ private: true }),
    );
    rmSync(path.join(shared, "tsconfig.json"));

    const outcome = await runCli(
        ["init", "--package", "--json"],
        testEnvironment(),
        shared,
    );
    assert.deepEqual(JSON.parse(outcome.output).problems, [
        "The package.json has no name. The apps import the Components by the name of this package.",
        "This app does not list react. It needs React 19.",
        "This app does not list react-dom. It needs React DOM 19.",
        "No tsconfig.json was found. The command needs a TypeScript project.",
    ]);

    rmSync(path.join(shared, "package.json"));
    assert.match(
        (await runCli(["init", "--package"], testEnvironment(), shared)).output,
        /Run the command in the folder of the shared package\./,
    );
});

test("a shared path is relative, and doctor checks the shared package's Components", async () => {
    const { app, shared, environment } = await workspace();
    await runCli(["add", "dialog"], environment, app);
    rmSync(path.join(shared, "src/components/ui/button"), { recursive: true });

    const report = await runCli(["doctor", "--json"], environment, app);
    assert.deepEqual(JSON.parse(report.output).problems, [
        'In ../../packages/ui: button is recorded in linen.config.json, but its folder is gone. Run "add button" or "remove button".',
        'In ../../packages/ui: dialog needs button, which is missing. Run "add button".',
    ]);

    const base = JSON.parse(read(app, "linen.config.json"));
    for (const bad of ["/abs/ui", "C:/ui", "..\\ui", 7]) {
        assert.equal(
            configProblem({ ...base, shared: bad }),
            "shared must be a relative path to the shared package, written with /",
        );
    }
});

test("doctor does not throw for an app of a workspace whose record is not empty", async () => {
    const root = fixtureApp("monorepo");
    const app = path.join(root, "apps", "web");
    const shared = path.join(root, "packages", "ui");
    const environment = testEnvironment(fakeRunner().run);
    await runCli(["init", "--package"], environment, shared);
    await runCli(["init", "--shared", "../../packages/ui"], environment, app);

    const config = JSON.parse(read(app, "linen.config.json"));
    config.installed = {
        alpha: { version: "1.2.3", hash: "x", nodes: [], needs: [] },
    };
    writeFileSync(path.join(app, "linen.config.json"), JSON.stringify(config));

    const result = doctor({ root: app });
    assert.equal(result.ok, false);
    assert.match(
        /** @type {{ problems: string[] }} */ (result).problems.join("\n"),
        /keeps them in the shared package/,
    );
});

test("an app of a workspace tells Tailwind CSS where the shared Components are, once", async () => {
    const root = fixtureApp("monorepo");
    const app = path.join(root, "apps", "web");
    const shared = path.join(root, "packages", "ui");
    const environment = testEnvironment(fakeRunner().run);

    await runCli(["init", "--package"], environment, shared);
    await runCli(["init", "--shared", "../../packages/ui"], environment, app);
    assert.equal(
        read(app, "src/app/globals.css"),
        `@import "tailwindcss";\n@source "../../../../packages/ui/src/components/ui";\n\n${testTheme}`,
    );

    const again = await runCli(["init"], environment, app);
    assert.equal(again.code, 0);
    assert.equal(read(app, "src/app/globals.css").match(/@source/g)?.length, 1);

    assert.equal(
        withSource("body {}\n", "../ui"),
        '@source "../ui";\nbody {}\n',
    );
    assert.equal(
        withSource('@import "tailwindcss";', "../ui"),
        '@import "tailwindcss";\n@source "../ui";\n',
    );
});

test("an app with a shared package needs no import alias", async () => {
    const { root, shared, environment } = await workspace();
    // Set up again from nothing, without an alias in its tsconfig.json.
    const app = path.join(root, "apps", "web");
    rmSync(path.join(app, "linen.config.json"));
    writeFileSync(path.join(app, "tsconfig.json"), "{}");

    for (const argv of [
        ["init", "--shared", "../../packages/ui"],
        ["init"],
        ["add", "dialog"],
        ["doctor"],
    ]) {
        const { code, output } = await runCli(argv, environment, app);
        assert.equal(code, 0, output);
    }
    assert.equal(
        existsSync(path.join(shared, "src/components/ui/dialog/dialog.tsx")),
        true,
    );
});

test("a Vite app with a shared package gets no note about an alias", async () => {
    const { root, environment } = await workspace();
    const app = path.join(root, "apps", "admin");
    cpSync(fixtureApp("vite"), app, { recursive: true });
    writeFileSync(path.join(app, "vite.config.ts"), "export default {};\n");

    const { code, output } = await runCli(
        ["init", "--shared", "../../packages/ui"],
        environment,
        app,
    );
    assert.equal(code, 0, output);
    assert.doesNotMatch(output, /Note:/);
});

test("add in a shared package does not install what its peer dependencies list", async () => {
    const { shared, runner, environment } = await workspace();
    const icon = registryComponent("icon", {
        packages: { "lucide-react": "0.5.1" },
    });
    const config = JSON.parse(read(shared, "linen.config.json"));
    writeFileSync(
        path.join(shared, "linen.config.json"),
        JSON.stringify({ ...config, registry: localRegistry([icon]) }),
    );
    editManifest(shared, (manifest) => {
        manifest.peerDependencies = { "lucide-react": "*" };
    });

    assert.equal((await runCli(["add", "icon"], environment, shared)).code, 0);
    assert.deepEqual(runner.calls, []);
});

test("doctor in an app prints the notes of its shared package", async () => {
    const { app, shared, environment } = await workspace();
    await runCli(["add", "dialog"], environment, app);
    const config = JSON.parse(read(shared, "linen.config.json"));
    delete config.installed.button;
    writeFileSync(
        path.join(shared, "linen.config.json"),
        JSON.stringify(config),
    );

    assert.match(
        (await runCli(["doctor"], environment, app)).output,
        /^Note: In \.\.\/\.\.\/packages\/ui: dialog needs button\. Its folder is there/m,
    );
});

test("a broken linen.config.json of the shared package is named as broken", async () => {
    const { app, shared, environment } = await workspace();
    writeFileSync(path.join(shared, "linen.config.json"), "{");

    for (const command of ["list", "doctor"]) {
        assert.match(
            (await runCli([command], environment, app)).output,
            /In \.\.\/\.\.\/packages\/ui: linen\.config\.json is not valid JSON\./,
        );
    }
});

test("init --package says where the Components go, and no import path", async () => {
    const shared = path.join(fixtureApp("monorepo"), "packages", "ui");

    assert.match(
        (
            await runCli(
                ["init", "--package"],
                testEnvironment(fakeRunner().run),
                shared,
            )
        ).output,
        /\nComponents go in src\/components\/ui\.\n$/,
    );
});

test("a library missing from the shared package is said of that package, not of the app", async () => {
    const { root, app, shared, environment } = await workspace();
    rmSync(path.join(root, "node_modules"), { recursive: true });
    installLibrary(app, "1.2.3");

    assert.deepEqual(doctor({ root: app }), {
        ok: false,
        command: "doctor",
        problems: [
            "In ../../packages/ui: linen-ui is not installed. Install your packages.",
        ],
    });
    assert.equal(
        (await runCli(["add", "button"], environment, app)).output,
        `linen-ui is not installed in ${shared}. Run "npx linen-ui init" there, or install your packages, first.\n`,
    );
});
