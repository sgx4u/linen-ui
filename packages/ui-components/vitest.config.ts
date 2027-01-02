import { fileURLToPath } from "node:url";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig, type ViteUserConfig } from "vitest/config";

const coverage = {
    provider: "v8" as const,
    reporter: ["text"],
    include: ["src/**/*.ts", "src/**/*.tsx"],
    exclude: ["src/**/tests/**"],
    thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
    },
};

/**
 * The elements are tested on the source of the core and of the React layer, not
 * on the build, and on the theme, which the package has no entry for.
 */
const alias = [
    {
        find: /^linen-ui\/react$/,
        replacement: fileURLToPath(
            new URL("../ui-react/src/index.ts", import.meta.url),
        ),
    },
    {
        find: /^linen-ui$/,
        replacement: fileURLToPath(
            new URL("../ui-core/src/index.ts", import.meta.url),
        ),
    },
    {
        find: /^linen-ui\/(behaviors|definitions|page|agent)$/,
        replacement: fileURLToPath(
            new URL("../ui-core/src/$1/index.ts", import.meta.url),
        ),
    },
    {
        find: /^linen-ui\/effects\/(.+)$/,
        replacement: fileURLToPath(
            new URL("../ui-core/src/effects/$1.ts", import.meta.url),
        ),
    },
    {
        find: /^linen-ui\/styles/,
        replacement: fileURLToPath(
            new URL("../ui-core/styles", import.meta.url),
        ),
    },
];

/**
 * Node and Chromium projects for `@linen-ui/components`.
 *
 * Coverage thresholds live only in the library configs. The binding is
 * annotated so `isolatedDeclarations` can type the default export.
 */
const vitestConfig: ViteUserConfig = defineConfig({
    test: {
        coverage,
        projects: [
            {
                resolve: { alias },
                test: {
                    name: "node",
                    // Vitest empties a stylesheet unless it is listed.
                    css: { include: [/tailwindcss/, /globals\.css/] },
                    include: ["src/**/*-node.test.{ts,tsx}"],
                },
            },
            {
                resolve: { alias },
                test: {
                    name: "chromium",
                    include: ["src/**/*-browser.test.{ts,tsx}"],
                    setupFiles: ["./src/tests/park-pointer.ts"],
                    browser: {
                        enabled: true,
                        headless: true,
                        // Headless Chromium hides the scrollbars a person sees.
                        provider: playwright({
                            launchOptions: {
                                ignoreDefaultArgs: ["--hide-scrollbars"],
                            },
                        }),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});

export default vitestConfig;
