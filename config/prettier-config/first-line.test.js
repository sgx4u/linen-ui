import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";

const long = "A text that is much too long to fit on a line of eighty characters.";
const argument = `"${"a".repeat(50)}"`;

for (const path of ["src/a.ts", "src/a.tsx", "src/tests/a.ts", "eval/a.mjs"]) {
    const filepath = fileURLToPath(
        new URL(`../../packages/ui-core/${path}`, import.meta.url),
    );

    for (const text of [
        `const words = "${long}";`,
        `const words = {\n    name: "${long}",\n    "a-name": "${long}",\n};`,
        `object.words = "${long}";`,
        `class Words {\n    name = "${long}";\n}`,
        `const words = () => "${long}";`,
        `throw new Error("${long}");`,
        `expect(words(1)).toBe("${long}");`,
        // What stands around the text breaks as it does with a short one.
        `words(\n    ${argument},\n    first(\n        second("${long}"),\n    ),\n    third,\n);`,
        // More than one argument, and a chosen text, break as in Prettier.
        `words(\n    ${argument},\n    ${argument},\n);`,
        `const words = on\n    ? ${argument}\n    : ${argument};`,
    ]) {
        test(`${path} keeps the lines of ${text}`, async () => {
            const options = await resolveConfig(filepath);

            assert.equal(
                await format(text, { ...options, filepath }),
                `${text}\n`,
            );
        });
    }
}
