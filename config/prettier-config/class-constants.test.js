import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";

/** Formats a file at `path` the way the workspace does. */
async function formatted(text, path) {
    const filepath = fileURLToPath(
        new URL(`../../packages/ui-core/src/${path}`, import.meta.url),
    );

    return format(text, { ...(await resolveConfig(filepath)), filepath });
}

for (const [text, wanted] of [
    ['const a = "px-4 flex";', 'const a = "px-4 flex";'],
    ['const baseClasses = "px-4 flex";', 'const baseClasses = "flex px-4";'],
    [
        'const sizeClasses = { sm: "px-4 flex", md: "" };',
        'const sizeClasses = { sm: "flex px-4", md: "" };',
    ],
    [
        'x({ classes: { base: "px-4 flex" } });',
        'x({ classes: { base: "flex px-4" } });',
    ],
    [
        "const aClassName = `px-4 flex ${b} mt-1 block`;",
        "const aClassName = `flex px-4 ${b} mt-1 block`;",
    ],
    [
        'function aClassName() {\n    return on ? " px-4 flex" : "a";\n}',
        'function aClassName() {\n    return on ? " flex px-4" : "a";\n}',
    ],
    // This one is what the Tailwind CSS plugin does by itself.
    ['cn("px-4 flex");', 'cn("flex px-4");'],
    // A Token of the Theme and a movement are known, so they follow `peer`.
    [
        'const aClasses = "bg-primary animate-shine peer";',
        'const aClasses = "peer animate-shine bg-primary";',
    ],
]) {
    test(`${text} is sorted when it holds class names`, async () => {
        assert.equal(await formatted(text, "a.ts"), `${wanted}\n`);
    });
}

test("a test file keeps its order", async () => {
    const text = 'const baseClasses = cn("px-4 flex");\n';

    assert.equal(await formatted(text, "tests/a.test.ts"), text);
});
