/**
 * One budget per public entry, measured minified and brotlied
 * with every shared chunk it loads. A subpath budget catches growth in one
 * module that the root budget would hide. The budget of `classNameOf`, which
 * almost every copied Component imports, is nearly all `cn` and its table of
 * Tailwind CSS classes, and an app pays it once. The budget of `isUnsafeUrl`
 * fails when a call at module load makes one import cost more than itself. The budget of `defineComponent`, which a
 * page with its own Components loads, fails when it carries the conformance
 * suites. The budgets of the React entry count the core
 * chunks it loads, but not React and React DOM: size-limit leaves out the peer
 * dependencies.
 *
 * @type {import("size-limit").SizeLimitConfig}
 */
const sizeLimitConfig = [
    ...[
        "beam",
        "bounce",
        "confetti",
        "glow",
        "magnet",
        "ripple",
        "shine",
        "spotlight",
        "squish",
        "stagger",
        "tilt",
    ].map((name) => ({
        name: `effect ${name}`,
        path: `dist/effects/${name}.js`,
        // Paper that tumbles and falls takes a little more to work out.
        limit: name === "confetti" ? "800 B" : "600 B",
    })),
    { name: "root", path: "dist/index.js", limit: "30 kB" },
    {
        name: "behaviors",
        path: "dist/behaviors.js",
        limit: "6.5 kB",
    },
    {
        name: "definitions",
        path: "dist/definitions.js",
        limit: "10 kB",
    },
    { name: "page", path: "dist/page.js", limit: "7 kB" },
    { name: "agent", path: "dist/agent.js", limit: "13.6 kB" },
    {
        name: "classNameOf alone",
        path: "dist/index.js",
        import: "{ classNameOf }",
        limit: "4.8 kB",
    },
    {
        name: "isUnsafeUrl alone",
        path: "dist/index.js",
        import: "{ isUnsafeUrl }",
        limit: "150 B",
    },
    {
        name: "defineComponent alone",
        path: "dist/index.js",
        import: "{ defineComponent }",
        limit: "2.8 kB",
    },
    { name: "react", path: "dist/react.js", limit: "12.1 kB" },
    {
        name: "safeUrl alone",
        path: "dist/react.js",
        import: "{ safeUrl }",
        limit: "300 B",
    },
];

export default sizeLimitConfig;
