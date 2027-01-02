import assert from "node:assert/strict";
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { getContrastRatio } from "@sgx4u/color";
import { runCli } from "./cli.mjs";
import { palette } from "./palette.mjs";
import { appWithRegistry, read, testEnvironment } from "./testing.mjs";
import {
    decodeTheme,
    encodeTheme,
    presetOf,
    themeBlock,
    themeColors,
    themeCss,
    themeFonts,
    themeName,
    themeNeutrals,
    themePresets,
    themeRadii,
    withPreset,
} from "./theme.mjs";

const ocean = /** @type {import("./theme.mjs").ThemeType} */ (
    themePresets["ocean"]
);

test("a code gives back the theme it was made from", () => {
    for (const neutral of themeNeutrals) {
        for (const primary of themeColors) {
            for (const radius of Object.keys(themeRadii)) {
                for (const font of Object.keys(themeFonts)) {
                    const theme = {
                        neutral,
                        primary,
                        secondary: "rose",
                        radius,
                        font,
                    };
                    assert.deepEqual(decodeTheme(encodeTheme(theme)), theme);
                }
            }
        }
    }
});

test("the codes of the presets never change", () => {
    assert.deepEqual(
        Object.fromEntries(
            Object.entries(themePresets).map(([name, theme]) => [
                name,
                encodeTheme(theme),
            ]),
        ),
        {
            default: "a01k20",
            ocean: "a3jh20",
            forest: "a6fd30",
            sunset: "a4ap30",
            blossom: "a5ol43",
            grape: "a1ln20",
            editorial: "a88914",
            terminal: "a7gb05",
        },
    );
});

test("a name works in any letter case, and anything else is refused", () => {
    assert.equal(decodeTheme(" Ocean "), ocean);
    assert.equal(themeName(ocean), "ocean");
    assert.equal(themeName({ ...ocean, radius: "full" }), undefined);
    for (const wrong of [
        "",
        "sea",
        "a3jh2",
        "a3jh200",
        "b3jh20",
        "azjh20",
        "a3j-20",
        "constructor",
        "__proto__",
    ]) {
        assert.equal(decodeTheme(wrong), undefined, wrong);
    }
});

test("only what differs from the theme of the package is written", () => {
    const base = /** @type {import("./theme.mjs").ThemeType} */ (
        themePresets["default"]
    );

    assert.equal(themeCss(base), "");
    assert.equal(
        themeCss({ ...base, radius: "large" }),
        ":root {\n    --radius: 0.75rem;\n}\n",
    );
    assert.match(
        themeCss({ ...base, font: "serif" }),
        /^body \{\n {4}font-family: Charter/,
    );
});

test("a preset sets every grey of the theme, in light and in dark", () => {
    const styles = path.join(import.meta.dirname, "../../ui-core/styles");
    /**
     * @param {string} css
     * @param {string} selector
     */
    const blockOf = (css, selector) =>
        css.split(`${selector} {\n`)[1]?.split("\n}")[0] ?? "";

    for (const selector of [":root", ".dark"]) {
        const greys = [
            ...blockOf(read(styles, "globals.css"), selector).matchAll(
                /--([\w-]+): oklch\([\d.]+% 0 0\);/g,
            ),
        ]
            .map(([, name]) => name)
            // The page stays white in light.
            .filter((name) => selector === ".dark" || name !== "background");
        assert.ok(greys.length > 0);

        for (const neutral of themeNeutrals.slice(1)) {
            const block = blockOf(themeCss({ ...ocean, neutral }), selector);
            for (const name of greys) {
                assert.ok(
                    block.includes(`--${name}: `),
                    `${selector} ${neutral}: ${name}`,
                );
            }
            const placeholder = /--input-placeholder: ([^;]+);/.exec(
                block,
            )?.[1];
            const page = /--background: ([^;]+);/.exec(block)?.[1] ?? "#ffffff";
            const ratio =
                getContrastRatio({
                    foreground: placeholder ?? "",
                    background: page,
                }) ?? 0;
            assert.ok(ratio >= 4.5, `${selector} ${neutral}: ${ratio}`);
        }
    }
});

test("words on a color can be read, in light and in dark", () => {
    /**
     * @param {string} color
     * @param {string} css One block of a theme.
     */
    const valueOf = (color, css) =>
        /** @type {string} */ (
            new RegExp(`--${color}: ([^;]+);`).exec(css)?.[1]
        );

    for (const primary of themeColors) {
        if (primary === "zinc") continue;
        const [light = "", dark = ""] = themeCss({
            ...ocean,
            primary,
            secondary: primary,
        }).split(".dark");
        const pairs = [
            [valueOf("primary", light), "#ffffff"],
            [valueOf("primary", dark), valueOf("background", dark)],
            [valueOf("secondary", light), "#ffffff"],
            [valueOf("secondary", dark), valueOf("background", dark)],
            [valueOf("primary-dark", light), valueOf("primary-accent", light)],
            [valueOf("primary-dark", dark), valueOf("primary-accent", dark)],
            [
                valueOf("secondary-dark", light),
                valueOf("secondary-light", light),
            ],
            [valueOf("secondary-dark", dark), valueOf("secondary-light", dark)],
            [valueOf("foreground", dark), valueOf("muted-light", dark)],
            [valueOf("muted-foreground", dark), valueOf("muted", dark)],
            [valueOf("foreground", dark), valueOf("muted-dark", dark)],
        ];
        for (const [color, page = ""] of pairs) {
            // Indigo is the secondary color of the package, so it is not written.
            if (color === undefined) continue;
            const ratio =
                getContrastRatio({
                    foreground: page,
                    background: color,
                }) ?? 0;
            assert.ok(ratio >= 4.5, `${primary}: ${ratio}`);
        }
    }
    assert.equal(
        Object.values(palette).every((scale) => scale.length === 11),
        true,
    );
});

test("a stylesheet holds one preset, which can be replaced and taken away", () => {
    const css = "a {\r\n}\r\n";
    const themed = withPreset(css, ocean);

    assert.deepEqual(presetOf(themed), { code: "a3jh20", edited: false });
    assert.ok(!/[^\r]\n/.test(themed));

    const replaced = withPreset(
        themed,
        /** @type {any} */ (themePresets["grape"]),
    );
    assert.equal(replaced.match(/Theme preset/g)?.length, 1);
    assert.equal(
        withPreset(replaced, /** @type {any} */ (themePresets["default"])),
        css,
    );
});

test("a formatter does not count as an edit, and a new value does", () => {
    const text = themeBlock(ocean);

    assert.equal(presetOf(text.replaceAll("    ", "  "))?.edited, false);
    assert.equal(
        presetOf(text.replace("--primary: ", "--primary: red; --x: "))?.edited,
        true,
    );
    assert.equal(presetOf("a {}"), undefined);
});

test("theme writes the stylesheet, and keeps a preset that was edited", async () => {
    const root = appWithRegistry([]);
    const file = "src/app/globals.css";
    const before = read(root, file);
    const run = async (/** @type {string[]} */ ...argv) => {
        const { code, output } = await runCli(
            ["theme", ...argv, "--json"],
            testEnvironment(),
            root,
        );
        return { code, ...JSON.parse(output) };
    };

    const listed = await run();
    assert.equal(listed.name, "default");
    assert.equal(listed.presets.length, Object.keys(themePresets).length);

    assert.deepEqual((await run("ocean", "--dry-run")).changed, [file]);
    assert.equal(read(root, file), before);

    assert.deepEqual((await run("ocean")).changed, [file]);
    assert.equal(presetOf(read(root, file))?.code, "a3jh20");
    assert.deepEqual((await run("ocean")).changed, []);

    writeFileSync(
        path.join(root, file),
        read(root, file).replace("--primary: ", "--primary: red; --x: "),
    );
    const edited = read(root, file);
    assert.equal((await run("grape")).code, 1);
    assert.equal((await run("default")).code, 1);
    assert.equal(read(root, file), edited);
    assert.equal((await run("grape", "--overwrite")).name, "grape");

    assert.equal((await run("nope")).code, 1);
    assert.equal((await run("ocean", "grape")).code, 1);
});

test("theme says in words what it did, and which presets there are", async () => {
    const root = appWithRegistry([]);
    const file = "src/app/globals.css";
    const run = async (/** @type {string[]} */ ...argv) =>
        (await runCli(["theme", ...argv], testEnvironment(), root)).output;

    assert.match(
        await run(),
        /^This app has the theme default \(a01k20\)\. The presets are:\n {2}default {4}a01k20\n[\s\S]*\nMake your own at https:\/\/linen-ui\.com\/docs\/theme\.\n$/,
    );
    assert.equal(
        await run("ocean", "--dry-run"),
        `The theme would be ocean (a3jh20).\nWould write ${file}\n`,
    );
    // A theme that is no preset has only its code.
    assert.equal(await run("a3jh30"), `The theme is a3jh30.\nWrote ${file}\n`);
    assert.equal(
        await run("a3jh30"),
        "Nothing changed: this app has the theme a3jh30.\n",
    );

    writeFileSync(path.join(root, "linen.config.json"), "[]");
    assert.equal(
        await run("ocean"),
        "linen.config.json must hold an object.\n",
    );
});

test("theme names a stylesheet that is not there", async () => {
    const root = appWithRegistry([]);
    rmSync(path.join(root, "src/app/globals.css"));

    assert.deepEqual(await runCli(["theme"], testEnvironment(), root), {
        code: 1,
        output: "The stylesheet src/app/globals.css was not found.\n",
    });
});

test("theme stops for a stylesheet without the theme, and writes nothing", async () => {
    const root = appWithRegistry([]);
    const file = "src/app/globals.css";
    const css = '@import "tailwindcss";\n';
    writeFileSync(path.join(root, file), css);

    for (const argv of [["theme"], ["theme", "ocean"], ["theme", "default"]]) {
        assert.deepEqual(await runCli(argv, testEnvironment(), root), {
            code: 1,
            output: `${file} does not have the theme. Run "npx linen-ui init" to add it. If another file has it, name that one as "css" in linen.config.json.\n`,
        });
    }
    assert.equal(read(root, file), css);
});
