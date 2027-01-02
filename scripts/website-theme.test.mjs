/**
 * Fails when the website's copy of the theme differs from the theme itself. The
 * website has the text in its own stylesheet, as any app that ran `init`.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const source = "packages/ui-core/styles/globals.css";
const copy = "apps/ui-docs/src/app/globals.css";

/**
 * The lines of a file of the repository.
 *
 * @param {string} file Its path from the root.
 * @returns {string[]}
 */
function linesOf(file) {
    return readFileSync(path.join(import.meta.dirname, "..", file), "utf8")
        .trimEnd()
        .split(/\r?\n/);
}

test("the stylesheet of the website ends with the theme", () => {
    // The import of Tailwind CSS is above what the website adds.
    const theme = linesOf(source);
    const first = theme.findIndex(
        (line) => line !== "" && !line.startsWith("@import"),
    );
    const website = linesOf(copy);
    const start = website.indexOf(theme[first] ?? "");
    assert.notEqual(start, -1, `${copy} does not have "${theme[first]}".`);

    const rules = theme.slice(first);
    const copied = website.slice(start);
    const length = Math.max(rules.length, copied.length);
    for (let at = 0; at < length; at += 1) {
        assert.equal(
            copied[at],
            rules[at],
            `${copy}:${start + at + 1} differs from ${source}:${first + at + 1}. Make the same change in both.\n  theme:   ${rules[at]}\n  website: ${copied[at]}`,
        );
    }
});
