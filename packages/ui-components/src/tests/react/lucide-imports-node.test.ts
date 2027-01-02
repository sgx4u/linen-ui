import { expect, test } from "vitest";

declare global {
    // Declaration merging needs an interface.
    // eslint-disable-next-line no-restricted-syntax
    interface ImportMeta {
        /** Vite reads the matched files while it builds the test. */
        glob(
            patterns: string | readonly string[],
            options: { query: "?raw"; import: "default"; eager: true },
        ): Record<string, string>;
        /** Vite loads the matched modules. */
        glob(
            patterns: string,
            options: { eager: true },
        ): Record<string, Record<string, unknown>>;
    }
}

/** Every source file of a Component that is not a test. */
const files = Object.entries(
    import.meta.glob("../../{elements,modules}/*/{core,react}/*.{ts,tsx}", {
        query: "?raw",
        import: "default",
        eager: true,
    }),
).map(([file, text]) => ({ file: file.replace("../../", ""), text }));

const importers = files.filter(({ text }) =>
    /["']lucide-react(\/[^"']*)?["']/.test(text),
);

test("only the React files of a Component import lucide-react, never its core", () => {
    expect(importers.length).toBeGreaterThan(0);
    expect(
        importers
            .map(({ file }) => file)
            .filter((file) => !file.includes("/react/")),
    ).toEqual([]);
});

test("lucide-react is imported by name only, so a bundler drops unused icons", () => {
    for (const { file, text } of importers) {
        const mentions = text.match(/["']lucide-react[^"']*["']/g) ?? [];
        const named =
            text.match(
                /^import\s+(type\s+)?\{[^}]*\}\s+from\s+"lucide-react";/gm,
            ) ?? [];

        expect(named, file).toHaveLength(mentions.length);
    }
});

/** The folders that draw a path from what they are given, and no icon. */
const drawings = [
    "elements/background/",
    "elements/chart/",
    "elements/qr-code/",
    "elements/signature-pad/",
];

test("only a drawing has an SVG path of its own", () => {
    expect(
        files
            .filter(
                ({ file }) =>
                    !drawings.some((folder) => file.startsWith(folder)),
            )
            .filter(({ text }) => /<path\b/.test(text))
            .map(({ file }) => file),
    ).toEqual([]);
});
