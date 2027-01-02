/**
 * Fails when a class of a Component or of the website breaks one of the color
 * rules: only the colors of the theme, as they are, each for its own job.
 */

import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.join(import.meta.dirname, "..");
const theme = readFileSync(
    path.join(root, "packages/ui-core/styles/globals.css"),
    "utf8",
);

/** The names of the colors of the theme, such as `muted-accent`. */
const themeColors = new Set(
    [...theme.matchAll(/--color-([\w-]+):/g)].map(([, name = ""]) => name),
);

const property = "bg|text|border(?:-[trblsexy])?|outline|ring|fill|stroke|from|via|to|shadow|decoration|divide|accent|caret";

/** A color class with its states: the states, what it paints and the color. */
const colorClass = new RegExp(
    `(?<![\\w-])((?:[^\\s"'\`]+:)?)(${property})-([a-z][a-z\\d-]*|\\[[^\\]\\s]+\\])(/[\\w.[\\]()-]+)?(?![\\w-])`,
    "g",
);

const tailwindColor =
    /^(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)$/;

const colorValue = /#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|oklab|color-mix)\(/i;

/** The problem of a bright color on words. */
const tooLight = "is too light for words: use the `-dark` one";

/**
 * Why a class breaks a rule, or `undefined` for one that does not.
 *
 * @param {string} states Such as `hover:`.
 * @param {string} paints Such as `bg`.
 * @param {string} color Such as `muted`.
 * @param {string} opacity Such as `/50`.
 * @returns {string | undefined}
 */
function problemOf(states, paints, color, opacity) {
    if (tailwindColor.test(color)) return "is not a color of the theme";
    if (color.startsWith("[")) {
        return colorValue.test(color) ? "writes a color of its own" : undefined;
    }
    if (!themeColors.has(color) && color !== "current") return undefined;
    if (opacity !== "" && !(paints === "text" && !themeColors.has(color))) {
        return "changes the opacity of a color";
    }
    if (paints === "border" && color === "border" && states === "") {
        return "is what every border has";
    }
    if (paints === "text") {
        if (/^(?:secondary|success|warn|danger|tone-\d+)$/.test(color)) {
            return tooLight;
        }
        if (/hover:$/.test(states) && color === "primary") {
            return "marks the brand: words under the pointer are `text-foreground`";
        }
    }
    if (paints === "bg" && /hover:$/.test(states)) {
        if (color === "background" || color === "background-light") {
            return "is a page: a hover is `bg-muted-accent`";
        }
    }

    return undefined;
}

/**
 * The files with colors of their own on purpose, each with its reason. A path
 * is a file, or a folder with everything in it.
 */
const own = [
    // The page of a code block has the colors of the code theme.
    "packages/ui-components/src/elements/code-block",
    "packages/ui-components/src/elements/code-diff",
    "packages/ui-components/src/modules/code-block-module",
    // The glow of the brand on the landing page.
    "apps/ui-docs/src/app/_components/Gradients.tsx",
    // The colors are the data: the palettes a visitor picks from.
    "apps/ui-docs/src/app/docs/elements/_data/chat/ChatHistoryDemo.tsx",
];

/** The files whose `text-` color fills a drawing, and is of no words. */
const drawings = [
    "packages/ui-components/src/elements/progress/core/progress-definition.ts",
    "packages/ui-components/src/elements/rating/react/rating.tsx",
    "apps/ui-docs/src/app/docs/elements/_data/rating/RatingColorsDemo.tsx",
    // The ring around the marker of the latest release.
    "apps/ui-docs/src/app/docs/_components/ReleaseTimeline.tsx",
];

/**
 * The broken rules in some code.
 *
 * @param {string} code
 * @returns {string[]}
 */
function problemsIn(code) {
    const withoutComments = code
        .replaceAll(/\/\*[\s\S]*?\*\//g, "")
        .replaceAll(/^\s*\/\/.*$/gm, "");

    return [...withoutComments.matchAll(colorClass)].flatMap(
        ([name, states = "", paints = "", color = "", opacity = ""]) => {
            const problem = problemOf(
                states,
                paints.split("-")[0] ?? "",
                color,
                opacity,
            );

            return problem === undefined ? [] : [`${name} ${problem}`];
        },
    );
}

test("it finds a class that breaks each rule, and no other", () => {
    assert.deepEqual(
        problemsIn(`
            /* bg-red-500 */
            // bg-red-500
            "bg-white hover:bg-muted/50 bg-[#fff] border-border text-warn"
            "group-hover:text-primary hover:bg-background-light"
            "bg-muted hover:bg-muted-accent text-primary text-sm/6 text-tone-1-dark"
            "bg-[linear-gradient(var(--border),transparent)] shadow-lg text-center"
        `).map((line) => line.split(" ")[0]),
        [
            "bg-white",
            "hover:bg-muted/50",
            "bg-[#fff]",
            "border-border",
            "text-warn",
            "group-hover:text-primary",
            "hover:bg-background-light",
        ],
    );
});

// The rules are in the manual of the Components, in its chapter on colors.
test("the Components and the website follow the color rules", () => {
    const files = globSync(
        [
            "packages/ui-components/src/{elements,modules}/**/*.{ts,tsx}",
            "apps/ui-docs/src/app/**/*.{ts,tsx}",
        ],
        { cwd: root },
    )
        .map((file) => file.replaceAll("\\", "/"))
        .filter(
            (file) =>
                !file.includes("/tests/") &&
                !own.some((one) => file === one || file.startsWith(`${one}/`)),
        );
    assert.ok(files.length > 500, `${files.length} files`);

    const problems = files
        .flatMap((file) =>
            problemsIn(readFileSync(path.join(root, file), "utf8")).map(
                (problem) => `${file}: ${problem}`,
            ),
        )
        .filter(
            (problem) =>
                !problem.includes(tooLight) ||
                !drawings.some((file) => problem.startsWith(file)),
        );

    assert.deepEqual(problems, []);
});
