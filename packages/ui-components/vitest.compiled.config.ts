import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";

import { defineConfig, type Plugin, type ViteUserConfig } from "vitest/config";

import base from "./vitest.config.js";

/**
 * Babel 7, which Next.js and the React Compiler use. With Babel 8 the compiler
 * skips every function that has a default in a destructured Prop, with no error.
 */
const { transformAsync } = createRequire(import.meta.url)("@babel/core-7");

/** The React files of the Components and of the React layer, without tests. */
const compiled =
    /\/packages\/(?:ui-components\/src\/.+\/react|ui-react\/src)\/(?!.*tests\/)[^?]+\.tsx?$/;

/** Puts the React Compiler on the source, as an app that has it on does. */
const reactCompiler: Plugin = {
    name: "react-compiler",
    enforce: "pre",
    async transform(code, id) {
        if (!compiled.test(id)) return undefined;

        const result = await transformAsync(code, {
            filename: id,
            babelrc: false,
            configFile: false,
            sourceMaps: "inline",
            parserOpts: {
                plugins: id.endsWith("x")
                    ? ["typescript", "jsx"]
                    : ["typescript"],
            },
            plugins: ["babel-plugin-react-compiler"],
        });

        return result?.code ?? undefined;
    },
};

/** The Chromium project of the plain run. */
const chromium = (base.test?.projects ?? []).filter(
    (project) =>
        typeof project === "object" &&
        "test" in project &&
        project.test?.name === "chromium",
);

/**
 * The browser tests again, on source that the React Compiler has compiled.
 *
 * With it a Component is not drawn again while its Props and the values it reads
 * stay the same. An effect that works only because its Component happened to be
 * drawn again passes the plain run and fails here.
 */
const vitestConfig: ViteUserConfig = defineConfig({
    cacheDir: fileURLToPath(
        new URL("node_modules/.vite-compiled", import.meta.url),
    ),
    test: {
        // With more pages at once a press in one waits past the limit of its test.
        maxWorkers: Math.min(6, Math.max(1, availableParallelism() - 1)),
        projects: chromium.map((project) => ({
            ...(project as ViteUserConfig),
            plugins: [reactCompiler],
            optimizeDeps: { include: ["react/compiler-runtime"] },
        })),
    },
});

export default vitestConfig;
