/**
 * `init`: checks the app, installs `linen-ui`, copies the theme into
 * the global stylesheet and writes `linen.config.json`. It asks nothing: it reads
 * the layout, and a flag overrides each choice. Running it again keeps
 * `linen.config.json` and the theme, and only puts back what is missing: the
 * library at this version and the theme.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
    configFileName,
    configProblem,
    readConfig,
    registryAddress,
    schemaAddress,
    writeConfig,
} from "./config.mjs";
import { installPackages } from "./package-manager.mjs";
import {
    inspectPackage,
    inspectProject,
    installedVersion,
    isFile,
} from "./project.mjs";
import { applyTheme, namedTheme } from "./theme-command.mjs";
import { hasTheme, presetBlock } from "./theme.mjs";

/** @typedef {import("./config.mjs").ConfigType} ConfigType */
/** @typedef {import("./project.mjs").ProjectType} ProjectType */

/**
 * @typedef {object} EnvironmentType What the command knows about its own package.
 * @property {string} version The version of `linen-ui` that is running.
 * @property {string} themeCss The text of the package's `globals.css`.
 * @property {import("./package-manager.mjs").RunnerType | undefined} [run] Stand-in for the package manager, for tests.
 */

/**
 * The choices a user makes for `init`; each left out is read from the app.
 *
 * @typedef {object} InitFlagsType
 * @property {string} [components] Folder of the Components, relative to the root.
 * @property {string | undefined} [alias] Import path of that folder.
 * @property {string} [css] The global stylesheet, relative to the root.
 * @property {boolean} [package] Set up a shared package of a workspace, which holds the Components.
 * @property {string} [shared] In an app of a workspace: the folder of that shared package.
 * @property {string} [theme] The code or the name of a theme preset for the stylesheet.
 */

/**
 * What an `init` that worked did.
 *
 * @typedef {object} InitResultType
 * @property {true} ok Always true: a run that stops reports problems instead.
 * @property {"init"} command The command that ran.
 * @property {string[]} changed Files written, relative to the root.
 * @property {string[]} kept Files that were there and were left alone.
 * @property {string[]} installed Packages installed, as `name@version`.
 * @property {string[]} notes Things the command could not check and the user should.
 * @property {ConfigType} config The `linen.config.json` the app has now.
 */

/**
 * A path as the config stores it: relative, with `/`, no `./` in front
 * and no `/` at the end.
 *
 * @param {string} given A path as a user writes it, with `/` or `\`.
 * @returns {string}
 */
export function tidyPath(given) {
    return given.replaceAll("\\", "/").replace(/^\.\//, "").replace(/\/+$/, "");
}

/**
 * The config `init` writes for an app, from its layout and the flags.
 *
 * @param {ProjectType} project What the inspection of the app found.
 * @param {InitFlagsType} flags The user's choices.
 * @returns {{ ok: true, config: ConfigType } | { ok: false, problems: string[] }} `ok: false` when a flag does not fit or the config would not be valid.
 */
export function plannedConfig(project, flags) {
    /**
     * The result when a flag does not fit.
     *
     * @param {...string} problems
     * @returns {{ ok: false, problems: string[] }}
     */
    const refused = (...problems) => ({ ok: false, problems });

    const prefix = project.sourceRoot === "" ? "" : `${project.sourceRoot}/`;
    const components = tidyPath(flags.components ?? `${prefix}components/ui`);
    const css = tidyPath(flags.css ?? project.css);

    /** @type {Partial<ConfigType>} */
    let layout;
    if (project.framework === "package") {
        // A shared package has no stylesheet and names no other package.
        const unused = /** @type {const} */ (["shared", "css"]).filter(
            (flag) => flags[flag] !== undefined,
        );
        if (unused.length > 0) {
            return refused(
                ...unused.map(
                    (flag) =>
                        `--${flag} does not go with --package: a shared package holds only the Components.`,
                ),
            );
        }

        // Components of one package import each other as sibling folders.
        layout = { components, alias: flags.alias ?? ".." };
    } else if (flags.shared !== undefined) {
        // The shared package decides where the Components go.
        const unused = /** @type {const} */ (["components", "alias"]).filter(
            (flag) => flags[flag] !== undefined,
        );
        if (unused.length > 0) {
            return refused(
                ...unused.map(
                    (flag) =>
                        `--${flag} does not go with --shared: the shared package says where its Components are.`,
                ),
            );
        }

        const shared = tidyPath(flags.shared);
        const there = readConfig(path.resolve(project.root, shared));
        if (!there.ok || there.config.framework !== "package") {
            return refused(
                `${shared} is not set up as a shared package. Create the package, then run "npx linen-ui init --package" in it.`,
            );
        }

        layout = { shared, css };
    } else if (flags.alias === undefined && !components.startsWith(prefix)) {
        return refused(
            `${components} is not a folder inside ${project.sourceRoot}, which the alias "${project.aliasPrefix}" points at. Pass the import path of the Components with --alias.`,
        );
    } else {
        layout = {
            components,
            alias:
                flags.alias ??
                `${project.aliasPrefix}/${components.slice(prefix.length)}`,
            css,
        };
    }

    const config = /** @type {ConfigType} */ ({
        $schema: schemaAddress,
        framework: project.framework,
        typescript: project.typescript,
        ...layout,
        registry: registryAddress,
        installed: {},
    });
    const problem = configProblem(config);

    return problem === undefined
        ? { ok: true, config }
        : refused(`${problem}.`);
}

/**
 * The import path of the Components, as `inspectProject` takes it.
 *
 * @param {{ alias?: string | undefined, shared?: string | undefined }} choice The flags of a first `init`, or the stored config.
 * @returns {string | undefined} `""` for an app that imports them from a shared package by its name, and so needs no alias.
 */
export function aliasOf({ alias, shared }) {
    return shared === undefined ? alias : "";
}

/**
 * The line break a text uses: `\r\n` when it has one, else `\n`.
 *
 * @param {string} text A file's contents.
 * @returns {string}
 */
function lineBreak(text) {
    return text.includes("\r\n") ? "\r\n" : "\n";
}

/**
 * A comment or a string, which are skipped, or an `@import` up to the end
 * of the line its `;` is on, or of the comment that begins there. An address
 * may hold a `;` of its own.
 */
const importStatement =
    /\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|@import\b(?:"[^"]*"|'[^']*'|url\([^)]*\)|[^;"'])*;?(?:\/\*[\s\S]*?\*\/|[^\n])*\n?/g;

/**
 * The `@import` statements of a stylesheet, also one written over several
 * lines.
 *
 * @param {string} css Text of the stylesheet.
 * @returns {{ text: string, end: number }[]} Each with where the line it ends on is over.
 */
function importsOf(css) {
    return [...css.matchAll(importStatement)]
        .filter(([text]) => text.startsWith("@import"))
        .map((match) => ({
            text: match[0],
            end: match.index + match[0].length,
        }));
}

/**
 * The stylesheet with `line` on a line of its own.
 *
 * @param {string} css Text of the stylesheet.
 * @param {string} line The new line, without its line break.
 * @param {number} [at] The start of a line, or the end of the text; the top when left out.
 * @returns {string}
 */
function withLine(css, line, at = 0) {
    const eol = lineBreak(css);
    const before = css.slice(0, at);
    const gap = before === "" || before.endsWith("\n") ? "" : eol;

    return `${before}${gap}${line}${eol}${css.slice(at)}`;
}

/** An import of a file of another site, such as a font. */
const otherSite = /^@import\s*(?:url\(\s*)?["']?(?:https?:)?\/\//;

/**
 * The stylesheet with the text of the theme at its end, once, so the theme wins
 * over the same variables of a starter app. The import of Tailwind CSS that the
 * theme begins with goes to the top, after the imports of other sites, unless
 * the stylesheet imports a file of its own, which may have it. A theme preset
 * stays below the theme, so the preset still wins.
 *
 * @param {string} css Text of the global stylesheet.
 * @param {string} theme The text of the package's `globals.css`.
 * @returns {string} The same text when it already has the theme.
 */
export function withTheme(css, theme) {
    if (hasTheme(css)) return css;

    const [preset = ""] = presetBlock.exec(css) ?? [];
    if (preset !== "") {
        const themed = withTheme(css.replace(preset, ""), theme);

        return withLine(themed, `${lineBreak(css)}${preset}`, themed.length);
    }

    const eol = lineBreak(css);
    const [tailwind = ""] = /^@import "tailwindcss";\s*/.exec(theme) ?? [];
    const imports = importsOf(css);
    const isLoaded = imports.some(({ text }) => !otherSite.test(text));
    const at = isLoaded ? 0 : (imports.at(-1)?.end ?? 0);
    const parts = [
        css.slice(0, at),
        isLoaded ? "" : tailwind,
        css.slice(at),
        theme.slice(tailwind.length).replaceAll(/\r?\n/g, eol),
    ];

    return (
        parts
            .map((part) => part.trimEnd())
            .filter((part) => part !== "")
            .join(eol + eol) + eol
    );
}

/**
 * The stylesheet with a Tailwind CSS `@source` line for a folder, added
 * once, after the last `@import`, or at the top when there is none.
 *
 * @param {string} css Text of the global stylesheet.
 * @param {string} folder The folder, relative to the stylesheet.
 * @returns {string} The same text when the line is already there.
 */
export function withSource(css, folder) {
    const line = `@source "${folder}";`;
    if (css.includes(line) || css.includes(`@source '${folder}';`)) return css;

    return withLine(css, line, importsOf(css).at(-1)?.end);
}

/**
 * Whether the app's Vite config seems to set an import alias, by an
 * `alias` of its own or by the plugin that reads tsconfig paths. The
 * file is code, so this only looks for the words.
 *
 * @param {string} root Absolute folder of the app.
 * @returns {boolean} True also when no Vite config is found.
 */
export function viteHasAlias(root) {
    // The names Vite itself looks for, in its order.
    for (const name of [
        "vite.config.js",
        "vite.config.mjs",
        "vite.config.ts",
        "vite.config.cjs",
        "vite.config.mts",
        "vite.config.cts",
    ]) {
        const file = path.join(root, name);
        if (!existsSync(file)) continue;

        return /\balias\b|tsconfig-?paths/i.test(readFileSync(file, "utf8"));
    }

    return true;
}

/**
 * The note for a Vite app whose config sets no import alias.
 *
 * @param {string} root Absolute folder of the app.
 * @param {ProjectType} project What the inspection of the app found.
 * @param {ConfigType} config The app's `linen.config.json`.
 * @returns {string[]} Empty when there is an alias, or when the app needs none.
 */
export function aliasNotes(root, project, config) {
    return project.framework === "vite" &&
        config.shared === undefined &&
        !viteHasAlias(root)
        ? [
              `No alias was found in vite.config. Vite does not read tsconfig paths, so add resolve.alias for "${project.aliasPrefix}", or imports of the Components will not resolve.`,
          ]
        : [];
}

/**
 * Whether the app already lists this version of the library and has it in
 * `node_modules`. An entry of a pnpm catalog counts as listed, whatever it
 * says. A workspace or a local link counts as it is: it is whatever the
 * developer pointed it at.
 *
 * @param {string} root Absolute folder of the app.
 * @param {string | undefined} range The app's range for `linen-ui`.
 * @param {string} version The version that is running.
 * @returns {boolean} False for any other range, also one that includes `version`.
 */
function hasLibrary(root, range, version) {
    return (
        range !== undefined &&
        (/^(workspace|link|file|portal):/.test(range) ||
            ((range === version || range.startsWith("catalog:")) &&
                installedVersion(root) === version))
    );
}

/**
 * The flags of a repeated `init` that differ from what `linen.config.json`
 * already says. The app is set up, so they change nothing.
 *
 * @param {ConfigType} config The stored config.
 * @param {InitFlagsType} flags
 * @returns {string[]} One sentence for each flag that was ignored.
 */
function ignoredFlags(config, flags) {
    /** @type {string[]} */
    const notes = [];

    if (flags.package === true && config.framework !== "package") {
        notes.push(
            `--package was ignored: this app is already set up as an app. To change it, edit ${configFileName}.`,
        );
    }
    for (const key of /** @type {const} */ ([
        "components",
        "alias",
        "css",
        "shared",
    ])) {
        const given = flags[key];
        if (given === undefined) continue;

        const stored = config[key];
        const same =
            stored !== undefined &&
            (key === "alias" ? given === stored : tidyPath(given) === stored);
        if (!same) {
            notes.push(
                `--${key} ${given} was ignored: this app is already set up${stored === undefined ? "" : ` with ${key} "${stored}"`}. To change it, edit ${configFileName}.`,
            );
        }
    }

    return notes;
}

/**
 * Runs `init` in the app at `root`. An existing `linen.config.json` wins over the
 * flags, and each ignored one is named in the notes.
 *
 * @param {object} input
 * @param {string} input.root Absolute folder of the app.
 * @param {InitFlagsType} input.flags The user's choices.
 * @param {EnvironmentType} input.environment The package's version and theme.
 * @returns {InitResultType | { ok: false, command: "init", problems: string[] }}
 * @example
 * init({ root: process.cwd(), flags: {}, environment })
 */
export function init({ root, flags: given, environment }) {
    const flags = {
        ...given,
        // An import path has its own slash after it.
        alias: given.alias?.replace(/(?<=.)\/+$/, ""),
    };
    /**
     * The result of a run that stops with these problems.
     *
     * @param {string[]} problems
     * @returns {{ ok: false, command: "init", problems: string[] }}
     */
    const stopped = (problems) => ({ ok: false, command: "init", problems });

    const existing = readConfig(root);
    if (!existing.ok && !existing.missing) return stopped([existing.problem]);

    const chosen =
        flags.theme === undefined ? undefined : namedTheme(flags.theme);
    if (chosen?.ok === false) return stopped(chosen.problems);

    // What is stored wins over the flags.
    const choice = existing.ok ? existing.config : flags;
    const asPackage = existing.ok
        ? existing.config.framework === "package"
        : flags.package === true;
    if (asPackage && chosen !== undefined) {
        return stopped([
            "--theme does not go with --package: a shared package has no stylesheet.",
        ]);
    }
    const inspected = asPackage
        ? inspectPackage(root)
        : inspectProject(root, choice.css, aliasOf(choice));
    if (!inspected.ok) return stopped(inspected.problems);

    const { project } = inspected;
    const planned = existing.ok ? existing : plannedConfig(project, flags);
    if (!planned.ok) return stopped(planned.problems);

    const { config } = planned;
    if (!asPackage && !isFile(path.join(root, config.css))) {
        return stopped([`The stylesheet ${config.css} was not found.`]);
    }

    /** @type {string[]} */
    const installed = [];
    if (
        !hasLibrary(root, project.dependencies["linen-ui"], environment.version)
    ) {
        try {
            installPackages({
                root,
                packages: [{ name: "linen-ui", version: environment.version }],
                run: environment.run,
            });
        } catch (error) {
            return stopped([/** @type {Error} */ (error).message]);
        }
        installed.push(`linen-ui@${environment.version}`);
    }

    /** @type {string[]} */
    const changed = [];
    /** @type {string[]} */
    const kept = [];
    /**
     * Writes a file of the app, making its folders, and lists it as changed.
     *
     * @param {string} file Relative to the root.
     * @param {string} text The new contents.
     * @returns {void}
     */
    const write = (file, text) => {
        mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        writeFileSync(path.join(root, file), text);
        changed.push(file);
    };

    /** @type {string[]} */
    const notes = [];
    if (!asPackage) {
        const cssFile = path.join(root, config.css);
        const raw = readFileSync(cssFile, "utf8");
        // A byte order mark is not part of the stylesheet, and stays.
        const css = raw.replace(/^\uFEFF/, "");
        const themed = withTheme(css, environment.themeCss);
        // Tailwind CSS does not look for classes in another package of
        // the workspace, so the app's stylesheet names the shared one.
        const shared =
            config.shared === undefined
                ? undefined
                : readConfig(path.resolve(root, config.shared));
        const sourced =
            shared?.ok === true
                ? withSource(
                      themed,
                      path
                          .relative(
                              path.dirname(cssFile),
                              path.resolve(
                                  root,
                                  /** @type {string} */ (config.shared),
                                  shared.config.components,
                              ),
                          )
                          .replaceAll("\\", "/"),
                  )
                : themed;

        const applied =
            chosen === undefined
                ? { ok: /** @type {const} */ (true), css: sourced }
                : applyTheme({
                      css: sourced,
                      file: config.css,
                      theme: chosen.theme,
                  });
        // The rest of the app is still set up when its preset was edited.
        if (!applied.ok) notes.push(...applied.problems);
        const next = applied.ok ? applied.css : sourced;

        if (next === css) kept.push(config.css);
        else write(config.css, raw === css ? next : `\uFEFF${next}`);
    }

    if (existing.ok) notes.push(...ignoredFlags(existing.config, flags));
    notes.push(...aliasNotes(root, project, config));

    if (existing.ok) kept.push(configFileName);
    else {
        writeConfig(root, config);
        changed.push(configFileName);
    }

    return {
        ok: true,
        command: "init",
        changed,
        kept,
        installed,
        notes,
        config,
    };
}
