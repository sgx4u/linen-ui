import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const manifest = JSON.parse(
    readFileSync(path.join(import.meta.dirname, "package.json"), "utf8"),
);

// People import this package as `linen-ui/react`. `packages/linen-ui` builds that
// entry, and checks what it exports and loads.

test("stays a private source folder with no distribution surface", () => {
    assert.equal(manifest.name, "@linen-ui/react");
    assert.equal(manifest.private, true);
    assert.equal(manifest.license, "MIT");
    assert.equal(Object.hasOwn(manifest, "publishConfig"), false);

    for (const field of ["main", "module", "types", "exports", "files"]) {
        assert.equal(Object.hasOwn(manifest, field), false, field);
    }

    assert.equal(Object.hasOwn(manifest.scripts, "build"), false);
    assert.deepEqual(manifest.dependencies, {
        "@linen-ui/core": "workspace:*",
    });
});

test("takes React only as a peer dependency", () => {
    assert.deepEqual(Object.keys(manifest.peerDependencies).sort(), [
        "react",
        "react-dom",
    ]);
    assert.equal(Object.hasOwn(manifest.devDependencies, "react"), false);
    assert.equal(Object.hasOwn(manifest.devDependencies, "react-dom"), false);
});
