/**
 * `theme`: puts a theme preset into the stylesheet of an app, replaces the one
 * it has, or takes it away.
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readConfig } from "./config.mjs";
import { isFile } from "./project.mjs";
import {
    decodeTheme,
    encodeTheme,
    hasTheme,
    presetOf,
    themeName,
    themePresets,
    withPreset,
} from "./theme.mjs";

/** @typedef {import("./theme.mjs").ThemeType} ThemeType */

/** The page where a person makes a theme. */
export const themePage = "https://linen-ui.com/docs/theme";

/**
 * What a `theme` that worked did.
 *
 * @typedef {object} ThemeResultType
 * @property {true} ok Always true: a run that stops reports problems instead.
 * @property {"theme"} command The command that ran.
 * @property {boolean} dryRun True when nothing was changed.
 * @property {string} code The code of the theme the stylesheet has, or would have.
 * @property {string} [name] The name of its preset, when it is one.
 * @property {string[]} changed Files written, relative to the root.
 * @property {{ name: string, code: string }[]} [presets] The ready-made themes. Only when none was named.
 */

/**
 * The sentence for a stylesheet that does not have the theme of the package.
 *
 * @param {string} css Text of the stylesheet.
 * @param {string} file Its name, for the message.
 * @returns {string | undefined} Nothing when it has the theme.
 * @example
 * themeProblem("", "src/index.css")
 * // 'src/index.css does not have the theme. Run "npx linen-ui init" to add it. If another file has it, name that one as "css" in linen.config.json.'
 */
export function themeProblem(css, file) {
    return hasTheme(css)
        ? undefined
        : `${file} does not have the theme. Run "npx linen-ui init" to add it. If another file has it, name that one as "css" in linen.config.json.`;
}

/**
 * The theme a person named, or the sentence that says it is not one.
 *
 * @param {string} given A code or the name of a preset.
 * @returns {{ ok: true, theme: ThemeType } | { ok: false, problems: string[] }}
 * @example
 * namedTheme("ocean")
 */
export function namedTheme(given) {
    const theme = decodeTheme(given);

    return theme === undefined
        ? {
              ok: false,
              problems: [
                  `"${given}" is not a theme code or a preset. The presets are ${Object.keys(themePresets).join(", ")}, and ${themePage} makes a code.`,
              ],
          }
        : { ok: true, theme };
}

/**
 * The stylesheet with a theme, unless it has one that was edited by hand.
 *
 * @param {object} input
 * @param {string} input.css Text of the stylesheet.
 * @param {string} input.file Its name, for the message.
 * @param {ThemeType} input.theme
 * @param {boolean} [input.overwrite] Replaces an edited one too.
 * @returns {{ ok: true, css: string } | { ok: false, problems: string[] }}
 * @example
 * applyTheme({ css, file: "src/index.css", theme })
 */
export function applyTheme({ css, file, theme, overwrite = false }) {
    const preset = presetOf(css);
    if (preset?.edited === true && !overwrite) {
        return {
            ok: false,
            problems: [
                `The theme preset in ${file} was edited, so it was kept. Use "theme" with --overwrite to replace it.`,
            ],
        };
    }
    // A stylesheet that has the theme already is left as it is.
    if ((preset?.code ?? encodedDefault) === encodeTheme(theme)) {
        if (preset?.edited !== true) return { ok: true, css };
    }

    return { ok: true, css: withPreset(css, theme) };
}

const encodedDefault = encodeTheme(
    /** @type {ThemeType} */ (themePresets["default"]),
);

/**
 * Runs `theme` in the app at `root`. Without a name it changes nothing and
 * lists the presets. It stops when the stylesheet does not have the theme of
 * the package.
 *
 * @param {object} input
 * @param {string} input.root Absolute folder of the app.
 * @param {readonly string[]} input.names The code or the name of a preset, one at most.
 * @param {{ overwrite?: boolean, dryRun?: boolean }} input.flags
 * @returns {ThemeResultType | { ok: false, command: "theme", problems: string[] }}
 * @example
 * theme({ root: process.cwd(), names: ["ocean"], flags: {} })
 */
export function theme({ root, names, flags }) {
    const { overwrite = false, dryRun = false } = flags;
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "theme", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "theme", problems });

    const [given, ...more] = names;
    if (more.length > 0) {
        return stopped(["theme takes one code or the name of one preset."]);
    }
    const chosen = given === undefined ? undefined : namedTheme(given);
    if (chosen?.ok === false) return stopped(chosen.problems);

    const read = readConfig(root);
    if (!read.ok) return stopped([read.problem]);

    const { css: file } = read.config;
    if (file === undefined) {
        return stopped([
            "A shared package has no stylesheet. Run this in the app that uses it.",
        ]);
    }
    if (!isFile(path.join(root, file))) {
        return stopped([`The stylesheet ${file} was not found.`]);
    }

    const css = readFileSync(path.join(root, file), "utf8");
    // A preset holds only what differs from the theme, so it needs it.
    const problem = themeProblem(css, file);
    if (problem !== undefined) return stopped([problem]);

    if (chosen === undefined) {
        const code = presetOf(css)?.code ?? encodedDefault;

        return {
            ok: true,
            command: "theme",
            dryRun,
            ...described(code),
            changed: [],
            presets: Object.entries(themePresets).map(([name, preset]) => ({
                name,
                code: encodeTheme(preset),
            })),
        };
    }

    const applied = applyTheme({ css, file, theme: chosen.theme, overwrite });
    if (!applied.ok) return stopped(applied.problems);

    const changes = applied.css !== css;
    if (changes && !dryRun) writeFileSync(path.join(root, file), applied.css);

    return {
        ok: true,
        command: "theme",
        dryRun,
        ...described(encodeTheme(chosen.theme)),
        changed: changes ? [file] : [],
    };
}

/**
 * A code with the name of its preset, when it is one.
 *
 * @param {string} code
 * @returns {{ code: string, name?: string }}
 */
function described(code) {
    const theme = decodeTheme(code);
    const name = theme === undefined ? undefined : themeName(theme);

    return { code, ...(name === undefined ? {} : { name }) };
}
