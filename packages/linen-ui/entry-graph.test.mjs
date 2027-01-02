import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const distDirectory = path.join(import.meta.dirname, "dist");
const entryNames = [
    "index",
    "behaviors",
    "definitions",
    "page",
    "agent",
    "effects/beam",
    "effects/bounce",
    "effects/confetti",
    "effects/glow",
    "effects/magnet",
    "effects/ripple",
    "effects/shine",
    "effects/spotlight",
    "effects/squish",
    "effects/stagger",
    "effects/tilt",
];
// Browser names Node defines too. Without them Node has no DOM at all, so a
// module that touches it while it loads throws. A `typeof` guard is safe.
const removeBrowserNames = `
    for (const name of ["navigator", "localStorage", "sessionStorage", "Event", "CustomEvent"]) {
        delete globalThis[name];
    }
`;
const reactPattern = /^react(-dom)?(\/|$)/;

/**
 * Every module specifier a built file loads, from `import ... from`,
 * `import "x"`, `import("x")` and `require("x")`.
 *
 * @param {string} fileName File name inside `dist`.
 * @returns {string[]}
 */
function specifiersOf(fileName) {
    const source = readFileSync(path.join(distDirectory, fileName), "utf8");

    return [
        ...source.matchAll(
            /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\(\s*)["']([\w@./:-]+)["']/g,
        ),
    ].map((match) => match[1]);
}

/**
 * The files reachable from one entry through relative specifiers, and the
 * bare specifiers (packages) found on the way.
 *
 * @param {string} entryFile
 * @returns {{ files: Set<string>, packages: Set<string> }}
 */
function graphOf(entryFile) {
    const files = new Set();
    const packages = new Set();
    const queue = [entryFile];

    while (queue.length > 0) {
        const fileName = queue.pop();

        if (files.has(fileName)) {
            continue;
        }

        files.add(fileName);

        for (const specifier of specifiersOf(fileName)) {
            if (specifier.startsWith(".")) {
                queue.push(
                    path.posix.join(path.posix.dirname(fileName), specifier),
                );
            } else if (!specifier.startsWith("node:")) {
                packages.add(specifier);
            }
        }
    }

    return { files, packages };
}

for (const extension of [".js", ".cjs"]) {
    test(`no ${extension} chunk graph of a non-React entry reaches React`, () => {
        for (const name of entryNames) {
            const { files, packages } = graphOf(name + extension);

            assert.ok(files.size > 0, name);
            assert.deepEqual(
                [...packages].filter((specifier) =>
                    reactPattern.test(specifier),
                ),
                [],
                `${name}${extension} reaches React`,
            );
        }
    });

    test(`the react${extension} entry loads only React and the toolkit, and only chunks the core entries also load`, () => {
        const react = graphOf("react" + extension);
        const coreFiles = new Set(
            entryNames.flatMap((name) => [...graphOf(name + extension).files]),
        );

        assert.deepEqual(
            [...react.packages].filter(
                (specifier) =>
                    !reactPattern.test(specifier) &&
                    !specifier.startsWith("@sgx4u/"),
            ),
            [],
            "the only packages the React entry loads are React, React DOM and the toolkit",
        );

        // A chunk that only the React entry loads would be a second copy of
        // shared code. This holds whether the entry is full or empty.
        const ownFiles = [...react.files].filter(
            (fileName) => fileName !== "react" + extension,
        );

        assert.deepEqual(
            ownFiles.filter((fileName) => !coreFiles.has(fileName)),
            [],
        );
    });
}

test("every non-React entry loads with no DOM and React blocked, in ESM and CommonJS", () => {
    const script = `
        import { createRequire, registerHooks } from "node:module";
        registerHooks({
            resolve(specifier, context, next) {
                if (${String(reactPattern)}.test(specifier)) {
                    throw new Error("React was loaded: " + specifier);
                }
                return next(specifier, context);
            },
        });
        ${removeBrowserNames}
        const dist = ${JSON.stringify(`${pathToFileURL(distDirectory).href}/`)};
        const require = createRequire(dist);
        for (const name of process.argv.slice(1)) {
            await import(dist + name + ".js");
            require("./" + name + ".cjs");
        }
    `;
    /** Loads the entries in a fresh Node, in both formats. */
    const load = (names) =>
        spawnSync(
            process.execPath,
            ["--input-type=module", "--eval", script, ...names],
            { encoding: "utf8" },
        );

    const core = load(entryNames);
    assert.equal(core.status, 0, core.stderr);
    // The block works: the one entry that needs React does not load.
    assert.match(load(["react"]).stderr, /React was loaded: react/);
});
