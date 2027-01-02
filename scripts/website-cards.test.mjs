/**
 * Tests the code the website gives for a card of its first page: it has to work
 * in an app that has nothing of the website.
 */

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { readMoves, writeCards } from "../apps/ui-docs/scripts/card-code.mjs";

const cards = Object.entries(writeCards()).flatMap(([topic, codes]) =>
    Object.entries(codes).map(([name, code]) => ({
        place: `${topic}/${name}`,
        code,
    })),
);

test("a card imports only what an app has", () => {
    for (const { place, code } of cards)
        for (const [, from] of code.matchAll(/ from "([^"]+)";/g))
            assert.match(
                from,
                /^(?:react|lucide-react|linen-ui|@\/components\/ui\/[a-z-]+)$/,
                place,
            );
});

test("a card brings its helpers and movements along", () => {
    for (const { place, code } of cards) {
        assert.doesNotMatch(code, /\bMOVES\b|undefined\]|"undefined"/, place);
        for (const [, name] of code.matchAll(/animate-\[([a-z]+)_/g))
            assert.ok(code.includes(`@keyframes ${name} `), place);
        for (const [, name] of code.matchAll(
            /<(Tile|TileTitle|Split|Pile|Picture|PictureSizes|Steps|SoundBars)\b/g,
        ))
            assert.ok(code.includes(`function ${name}(`), `${place}: ${name}`);
    }
});

test("the first line adds every component of the card", () => {
    for (const { place, code } of cards) {
        const used = [...code.matchAll(/"@\/components\/ui\/([a-z-]+)"/g)].map(
            ([, name]) => name,
        );
        if (used.length > 0)
            assert.equal(
                code.split("\n")[0],
                `// npx linen-ui@latest add ${used.join(" ")}`,
                place,
            );
    }
});

test("each sample picture has a small copy", () => {
    const folder = path.join(
        import.meta.dirname,
        "../apps/ui-docs/public/assets/images/nature",
    );
    /** @param {string} place */
    const list = (place) =>
        readdirSync(place).filter((file) => file.endsWith(".webp"));

    assert.deepEqual(list(path.join(folder, "400")), list(folder));
});

test("the small copies are for the tablet width of the theme, and smaller", () => {
    const app = path.join(import.meta.dirname, "../apps/ui-docs/src/app");
    const tablet = /--breakpoint-tablet: ([^;]+);/.exec(
        readFileSync(path.join(app, "globals.css"), "utf8"),
    )?.[1];

    assert.match(
        readFileSync(
            path.join(app, "(landing-page)/_components/Tile.tsx"),
            "utf8",
        ),
        new RegExp(`media="\\(width <= ${tablet}\\)"`),
    );
});

test("a movement becomes a class with its keyframes", () => {
    const moves = readMoves(".beat {\n    animation: beat 3s ease infinite;\n}\n\n@keyframes beat {\n    to {\n        opacity: 0;\n    }\n}\n");

    assert.deepEqual(moves.get("beat"), {
        className: "motion-safe:animate-[beat_3s_ease_infinite]",
        keyframes: "@keyframes beat {\n    to {\n        opacity: 0;\n    }\n}",
    });
});
