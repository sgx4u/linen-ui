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
 * The Components some tests draw use this source and the source of the core,
 * not the build, so a test never holds two copies of either.
 */
const alias = [
    {
        find: /^linen-ui\/react$/,
        replacement: fileURLToPath(new URL("./src/index.ts", import.meta.url)),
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
];

/**
 * Node and Chromium projects for `@linen-ui/react`.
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
                    include: ["src/**/*-node.test.{ts,tsx}"],
                },
            },
            {
                resolve: { alias },
                test: {
                    name: "chromium",
                    include: ["src/**/*-browser.test.{ts,tsx}"],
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
