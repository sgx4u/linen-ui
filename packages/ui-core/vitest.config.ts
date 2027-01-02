import { fileURLToPath } from "node:url";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig, type ViteUserConfig } from "vitest/config";

const coverage = {
    provider: "v8" as const,
    reporter: ["text"],
    include: ["src/**/*.ts"],
    exclude: ["src/**/*.test.ts", "src/**/tests/**"],
    thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
    },
};

/** Some tests use real Definitions, which are built on this source. */
const alias = {
    "@linen-ui/components/core": fileURLToPath(
        new URL("../ui-components/src/core.ts", import.meta.url),
    ),
    "linen-ui": fileURLToPath(new URL("src/index.ts", import.meta.url)),
};

/**
 * Node and Chromium projects for `@linen-ui/core`.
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
                    css: { include: [/tailwindcss/] },
                    include: ["src/**/*-node.test.ts"],
                },
            },
            {
                resolve: { alias },
                test: {
                    name: "chromium",
                    include: ["src/**/*-browser.test.ts"],
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright(),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});

export default vitestConfig;
