import type { UserConfig } from "tsdown";

/**
 * tsdown config for `linen-ui`, the one package that is published.
 *
 * It has no source of its own. Each entry is a file of a private folder next to
 * it: the framework-free core in `packages/ui-core`, and the runtime of each
 * Framework layer, such as `packages/ui-react`. Another framework is one more
 * entry here.
 *
 * One entry per public path: the root re-exports the four modules, but not the
 * effects, which an element loads one by one when it names them, and each
 * module also has its own subpath, so a server that only edits Page
 * documents never loads the DOM Behaviors. The concrete Definitions in
 * `packages/ui-components` are not built: a Component reaches an app by Copy-in,
 * and the registry is made from the sources. The React source imports the core
 * as `@linen-ui/core`, whose `exports` name the same files as the entries here.
 * Then the `react` entry shares chunks with the other entries and
 * `dist/react.js` holds no second copy of the core. React itself stays
 * external, because it is an optional peer dependency. Code shared by two
 * entries goes into a shared chunk. The binding is annotated so
 * `isolatedDeclarations` can type the default export. The platform is
 * neutral because the core runs in the browser and on the server.
 */
const libraryConfig: UserConfig = {
    entry: {
        index: "../ui-core/src/index.ts",
        behaviors: "../ui-core/src/behaviors/index.ts",
        definitions: "../ui-core/src/definitions/index.ts",
        page: "../ui-core/src/page/index.ts",
        agent: "../ui-core/src/agent/index.ts",
        "effects/beam": "../ui-core/src/effects/beam.ts",
        "effects/bounce": "../ui-core/src/effects/bounce.ts",
        "effects/confetti": "../ui-core/src/effects/confetti.ts",
        "effects/glow": "../ui-core/src/effects/glow.ts",
        "effects/magnet": "../ui-core/src/effects/magnet.ts",
        "effects/ripple": "../ui-core/src/effects/ripple.ts",
        "effects/shine": "../ui-core/src/effects/shine.ts",
        "effects/spotlight": "../ui-core/src/effects/spotlight.ts",
        "effects/squish": "../ui-core/src/effects/squish.ts",
        "effects/stagger": "../ui-core/src/effects/stagger.ts",
        "effects/tilt": "../ui-core/src/effects/tilt.ts",
        react: "../ui-react/src/index.ts",
    },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: true,
    platform: "neutral",
    fixedExtension: false,
};

export default libraryConfig;
