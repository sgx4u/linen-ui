/**
 * Looks at an app before the command changes anything in it: which
 * framework it uses, whether it has what the Components need, and where
 * its files are.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parseJsonc } from "@sgx4u/json";
import { isPlainObject } from "@sgx4u/object";

/** The packages of Tailwind CSS that make the classes. */
const tailwindPackages = [
    "tailwindcss",
    "@tailwindcss/postcss",
    "@tailwindcss/vite",
];

/**
 * What an inspection learns about an app or a shared package.
 *
 * @typedef {object} ProjectType
 * @property {string} root Absolute folder of the app.
 * @property {"next" | "vite" | "package"} framework `package` is a shared package of a workspace.
 * @property {boolean} typescript Whether the project has a `tsconfig.json`.
 * @property {string} sourceRoot `"src"` when the app keeps its code there, else `""`.
 * @property {string} aliasPrefix The import alias of the source root, such as `"@"`.
 * @property {string} css The global stylesheet, relative to the root, with `/`.
 * @property {Record<string, string>} dependencies Every dependency the app lists, with its range.
 */

/** Where each kind of app keeps its global stylesheet, in the order tried. */
const stylesheets = {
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

/**
 * The highest major version a range allows, such as 19 for
 * `^18.0.0 || ^19.0.0` and for `>=18 <20`.
 *
 * @param {string} range A range from a `package.json`.
 * @returns {number | undefined} `Infinity` for a range with no upper end, as `>=18`, and `undefined` for one with no number, as `latest` or `workspace:*`, and for the name of a pnpm catalog.
 */
export function majorOf(range) {
    if (range.startsWith("catalog:")) return undefined;

    const majors = range.split("||").flatMap((part) => {
        const upper = /(<=?|\s-)\s*v?(\d+)([.\d]*)/.exec(part);
        if (upper !== null) {
            const [, sign, major, rest = ""] = upper;

            // Below 20.0.0 is 19, and below 20.1.0 is still 20.
            return (
                Number(major) - (sign === "<" && !/[1-9]/.test(rest) ? 1 : 0)
            );
        }

        return /^\s*>/.test(part)
            ? Infinity
            : (/\d+/.exec(part) ?? []).map(Number);
    });

    return majors.length === 0 ? undefined : Math.max(...majors);
}

/**
 * Reads a JSON file of the app, which may hold comments and may start
 * with a byte order mark.
 *
 * @param {string} file Absolute path.
 * @returns {{ ok: true, value: unknown } | { ok: false, reason: "missing" | "unreadable" | "invalid" }} `invalid` when the text is not JSON.
 */
export function readJsonFile(file) {
    let text;
    try {
        text = readFileSync(file, "utf8");
    } catch (error) {
        const code = /** @type {NodeJS.ErrnoException} */ (error).code;

        return {
            ok: false,
            reason:
                code === "ENOENT" || code === "ENOTDIR"
                    ? "missing"
                    : "unreadable",
        };
    }

    const parsed = parseJsonc(text);

    return parsed.success
        ? { ok: true, value: parsed.value }
        : { ok: false, reason: "invalid" };
}

/**
 * Reads a JSON file of the app.
 *
 * @param {string} file Absolute path.
 * @returns {unknown} `undefined` when the file is missing or is not JSON.
 */
export function readJson(file) {
    const read = readJsonFile(file);

    return read.ok ? read.value : undefined;
}

/**
 * @typedef {object} CompilerOptionsType The parts of a `tsconfig.json` that decide an import alias.
 * @property {Record<string, unknown>} [paths] The `paths` option.
 * @property {string} [pathsDir] The folder of the file that wrote `paths`, which its targets are relative to when there is no `baseUrl`.
 * @property {string} [baseUrl] The `baseUrl` option, as an absolute folder.
 */

/**
 * The alias options of a `tsconfig.json` or `jsconfig.json`, with what
 * it inherits through a relative `extends`. A missing file, a file that
 * is not JSON and a cycle of `extends` add nothing.
 *
 * @param {string} file Absolute path.
 * @param {string[]} [broken] Where each file that is not valid JSON is added.
 * @param {Set<string>} [seen] The files already read, so a cycle ends.
 * @returns {CompilerOptionsType}
 * @example
 * compilerOptionsOf("/work/app/tsconfig.json")
 */
export function compilerOptionsOf(file, broken = [], seen = new Set()) {
    const resolved = path.resolve(file);
    if (seen.has(resolved)) return {};
    seen.add(resolved);

    const read = readJsonFile(resolved);
    if (!read.ok && read.reason === "invalid") broken.push(resolved);
    const parsed = read.ok ? read.value : undefined;
    if (!isPlainObject(parsed)) return {};

    /** @type {CompilerOptionsType} */
    let result = {};
    const extended = parsed["extends"];
    for (const item of typeof extended === "string"
        ? [extended]
        : Array.isArray(extended)
          ? extended
          : []) {
        if (typeof item !== "string" || !item.startsWith(".")) continue;

        const target = path.resolve(path.dirname(resolved), item);
        const found = [target, `${target}.json`].find(isFile);
        if (found !== undefined) {
            result = { ...result, ...compilerOptionsOf(found, broken, seen) };
        }
    }

    const options = parsed["compilerOptions"];
    if (isPlainObject(options)) {
        if (typeof options["baseUrl"] === "string") {
            result.baseUrl = path.resolve(
                path.dirname(resolved),
                options["baseUrl"],
            );
        }
        if (isPlainObject(options["paths"])) {
            result.paths = options["paths"];
            result.pathsDir = path.dirname(resolved);
        }
    }

    return result;
}

/**
 * The alias that points at the source root, as in `"@/*": ["./src/*"]`.
 * A target is relative to `baseUrl` when there is one, else to the file
 * that holds `paths`.
 *
 * @param {CompilerOptionsType} options
 * @param {string} root Absolute folder of the app.
 * @param {string} sourceRoot `"src"` or `""`.
 * @returns {string | undefined} The alias without `/*`, such as `"@"`.
 */
export function aliasFrom(options, root, sourceRoot) {
    const { paths } = options;
    if (!isPlainObject(paths)) return undefined;

    const base = options.baseUrl ?? options.pathsDir ?? root;
    const source = path.resolve(root, sourceRoot);

    for (const [alias, targets] of Object.entries(paths)) {
        if (!alias.endsWith("/*") || !Array.isArray(targets)) continue;

        const points = targets.some(
            (target) =>
                typeof target === "string" &&
                target.endsWith("*") &&
                path.relative(
                    path.resolve(base, target.slice(0, -1)),
                    source,
                ) === "",
        );
        if (points) return alias.slice(0, -2);
    }

    return undefined;
}

/**
 * Why a JSON file of the app could not be used.
 *
 * @param {string} where The file, as the user knows it, such as `tsconfig.json`.
 * @param {"missing" | "unreadable" | "invalid"} reason
 * @returns {string}
 */
function jsonProblem(where, reason) {
    return reason === "invalid"
        ? `${where} is not valid JSON. Fix it, then run the command again.`
        : `${where} could not be read.`;
}

/**
 * The `package.json` of a folder, and every dependency it lists with its
 * range. A range under `dependencies` wins over one under
 * `peerDependencies`, and that one over `devDependencies`.
 *
 * @param {string} root Absolute folder of the app or shared package.
 * @param {string} what What the folder should be, in words, such as `your app`.
 * @returns {{ ok: true, manifest: Record<string, unknown>, dependencies: Record<string, string> } | { ok: false, problems: string[] }}
 */
export function readManifest(root, what) {
    const read = readJsonFile(path.join(root, "package.json"));
    if (!read.ok || !isPlainObject(read.value)) {
        return {
            ok: false,
            problems: [
                read.ok || read.reason === "invalid"
                    ? `The package.json in ${root} is not valid JSON, or does not hold an object. Fix it, then run the command again.`
                    : read.reason === "missing"
                      ? `No package.json was found in ${root}. Run the command in the folder of ${what}.`
                      : `The package.json in ${root} could not be read.`,
            ],
        };
    }

    const manifest = read.value;
    /** @type {Record<string, string>} */
    const dependencies = {};
    for (const field of [
        "devDependencies",
        "peerDependencies",
        "dependencies",
    ]) {
        const listed = manifest[field];
        if (!isPlainObject(listed)) continue;

        for (const [name, range] of Object.entries(listed)) {
            if (typeof range === "string") dependencies[name] = range;
        }
    }

    return { ok: true, manifest, dependencies };
}

/**
 * Checks the app at `root` and reads its layout. Nothing is changed.
 *
 * @param {string} root Absolute folder of the app.
 * @param {string} [stylesheet] The global stylesheet, when the caller names it.
 * @param {string} [alias] The import path of the Components, when the caller names it: the app's `paths` then need not hold one. `""` for an app that needs none, because a shared package holds its Components.
 * @returns {{ ok: true, project: ProjectType } | { ok: false, problems: string[] }} Every problem found, each as one sentence.
 * @example
 * inspectProject("/work/my-app")
 */
export function inspectProject(root, stylesheet, alias) {
    const read = readManifest(root, "your app");
    if (!read.ok) return read;

    const { dependencies } = read;
    const problems = [];
    /** @type {"next" | "vite"} */
    const framework =
        dependencies["next"] === undefined && dependencies["vite"] !== undefined
            ? "vite"
            : "next";
    // Next.js reads `app` in the root before `src/app`, and an app may keep
    // an unrelated `src` folder beside it.
    const sourceRoot =
        !(framework === "next" && existsSync(path.join(root, "app"))) &&
        existsSync(path.join(root, "src"))
            ? "src"
            : "";

    if (framework === "vite") {
        if (dependencies["@tailwindcss/vite"] === undefined) {
            problems.push("This app does not list @tailwindcss/vite. A Vite app needs the Tailwind CSS plugin for Vite.");
        }
    } else if (dependencies["next"] === undefined) {
        problems.push("This app lists neither next nor vite. The command supports a Next.js app with the App Router and a Vite app with React.");
    } else if (!existsSync(path.join(root, sourceRoot, "app"))) {
        problems.push(
            `No ${path.posix.join(sourceRoot, "app")} folder was found. The command needs the Next.js App Router.`,
        );
    }

    requireMajor(problems, dependencies, "react", 19, "React 19");
    requireMajor(problems, dependencies, "react-dom", 19, "React DOM 19");
    requireMajor(
        problems,
        dependencies,
        "tailwindcss",
        4,
        "Tailwind CSS 4.3 or later",
    );
    // Older ones leave out classes of the Components, with no error. The plugin
    // compiles them, and a lockfile can hold it at another version.
    for (const name of tailwindPackages) {
        const version =
            dependencies[name] === undefined
                ? undefined
                : installedVersion(root, name);
        if (version !== undefined && /^4\.[0-2]\./.test(version)) {
            problems.push(
                `This app has ${name} ${version} installed. It needs Tailwind CSS 4.3 or later.`,
            );
        }
    }

    // A project without TypeScript keeps its alias in jsconfig.json.
    const tsconfigRead = readJsonFile(path.join(root, "tsconfig.json"));
    const typescript = tsconfigRead.ok || tsconfigRead.reason !== "missing";
    const settings = typescript ? "tsconfig.json" : "jsconfig.json";
    const settingsRead = typescript
        ? tsconfigRead
        : readJsonFile(path.join(root, settings));
    if (!settingsRead.ok && settingsRead.reason !== "missing") {
        problems.push(jsonProblem(settings, settingsRead.reason));
    }

    // A Vite app keeps its paths in tsconfig.app.json, which tsconfig.json
    // only points at.
    /** @type {string[]} */
    const broken = [];
    const aliasPrefix =
        aliasFrom(
            compilerOptionsOf(path.join(root, settings), broken),
            root,
            sourceRoot,
        ) ??
        aliasFrom(
            compilerOptionsOf(path.join(root, "tsconfig.app.json"), broken),
            root,
            sourceRoot,
        ) ??
        alias;
    if (
        aliasPrefix === undefined &&
        (settingsRead.ok || settingsRead.reason === "missing")
    ) {
        const target = sourceRoot === "" ? "./*" : `./${sourceRoot}/*`;
        // The alias may be in a file that could not be read.
        problems.push(
            ...(broken.length > 0
                ? broken.map((file) =>
                      jsonProblem(
                          path.relative(root, file).replaceAll("\\", "/"),
                          "invalid",
                      ),
                  )
                : [
                      `${settings} has no import alias for the source folder. Add "paths": { "@/*": ["${target}"] } to compilerOptions${framework === "vite" ? `, in ${settings}${typescript ? " or tsconfig.app.json" : ""}, and the same alias to vite.config` : ""}. Or pass the import path of the Components with --alias.`,
                  ]),
        );
    }

    const css =
        stylesheet ??
        stylesheets[framework].find((file) => hasFile(path.join(root, file)));
    if (css === undefined) {
        problems.push(
            `No global stylesheet was found (${stylesheets[framework].slice(0, 2).join(" or ")}). Pass its path with --css.`,
        );
    }

    if (problems.length > 0) return { ok: false, problems };

    return {
        ok: true,
        project: {
            root,
            framework,
            typescript,
            sourceRoot,
            aliasPrefix: /** @type {string} */ (aliasPrefix),
            css: /** @type {string} */ (css),
            dependencies,
        },
    };
}

/**
 * The version of a package installed for the app: in its own
 * `node_modules`, or in one of a folder above it, as in a workspace.
 *
 * @param {string} root Absolute folder of the app.
 * @param {string} [name] The package; `linen-ui` when left out.
 * @returns {string | undefined} `undefined` when none of them has it.
 */
export function installedVersion(root, name = "linen-ui") {
    let folder = root;

    for (;;) {
        const manifest = readJson(
            path.join(folder, "node_modules", name, "package.json"),
        );
        if (
            isPlainObject(manifest) &&
            typeof manifest["version"] === "string"
        ) {
            return manifest["version"];
        }

        const parent = path.dirname(folder);
        if (parent === folder) return undefined;
        folder = parent;
    }
}

/**
 * Whether a path is a file, and not a folder.
 *
 * @param {string} file Absolute path.
 * @returns {boolean} `false` when nothing is there.
 */
export function isFile(file) {
    return statSync(file, { throwIfNoEntry: false })?.isFile() === true;
}

/**
 * Whether a file is there under exactly this name. Windows and macOS also
 * find `App.css` as `app.css`, a name that would not work on Linux.
 *
 * @param {string} file Absolute path.
 * @returns {boolean}
 */
function hasFile(file) {
    return (
        existsSync(file) &&
        readdirSync(path.dirname(file)).includes(path.basename(file))
    );
}

/**
 * Adds a problem when a dependency is missing or older than `major`.
 *
 * @param {string[]} problems Where the problem is added.
 * @param {Record<string, string>} dependencies What the app lists. A range with no number passes.
 * @param {string} name The package.
 * @param {number} major The lowest major version that will do.
 * @param {string} words What the app needs, such as `React 19`.
 * @returns {void}
 */
function requireMajor(problems, dependencies, name, major, words) {
    const range = dependencies[name];
    if (range === undefined) {
        problems.push(`This app does not list ${name}. It needs ${words}.`);

        return;
    }

    const found = majorOf(range);
    if (found !== undefined && found < major) {
        problems.push(`This app has ${name} ${range}. It needs ${words}.`);
    }
}

/**
 * Checks a shared package of a workspace: the package that holds the
 * Components for the apps beside it. Nothing is changed.
 *
 * @param {string} root Absolute folder of the package.
 * @returns {{ ok: true, project: ProjectType } | { ok: false, problems: string[] }} It needs a `package.json` with a name, React 19, React DOM 19 and a `tsconfig.json`.
 */
export function inspectPackage(root) {
    const read = readManifest(root, "the shared package");
    if (!read.ok) return read;

    const { manifest, dependencies } = read;
    const problems = [];
    if (typeof manifest["name"] !== "string" || manifest["name"] === "") {
        problems.push("The package.json has no name. The apps import the Components by the name of this package.");
    }
    requireMajor(problems, dependencies, "react", 19, "React 19");
    requireMajor(problems, dependencies, "react-dom", 19, "React DOM 19");
    const tsconfigRead = readJsonFile(path.join(root, "tsconfig.json"));
    if (!tsconfigRead.ok) {
        problems.push(
            tsconfigRead.reason === "missing"
                ? "No tsconfig.json was found. The command needs a TypeScript project."
                : jsonProblem("tsconfig.json", tsconfigRead.reason),
        );
    }
    if (problems.length > 0) return { ok: false, problems };

    return {
        ok: true,
        project: {
            root,
            framework: "package",
            typescript: true,
            sourceRoot: existsSync(path.join(root, "src")) ? "src" : "",
            aliasPrefix: "..",
            css: "",
            dependencies,
        },
    };
}
