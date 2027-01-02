import nextPlugin from "@next/eslint-plugin-next";
import { definePackageConfig } from "@repo/eslint-config";

export default [
    {
        ignores: [
            ".next/**",
            "out/**",
            "build/**",
            "next-env.d.ts",
            "src/components/ui/**",
        ],
    },
    ...definePackageConfig({ layer: "react" }),
    // The plugin alone: `eslint-config-next` does not take TypeScript 7.
    nextPlugin.configs["core-web-vitals"],
    {
        // They run on the server only, where they read the files of the code.
        files: [
            "src/app/docs/_utils/element-source.util.ts",
            "src/app/docs/_utils/load-code.util.ts",
        ],
        rules: { "no-restricted-imports": "off" },
    },
    {
        // Readers copy the examples into any React app, so they use a plain `img`.
        // So do the scenes of the card pictures, which are no pages.
        files: ["src/app/docs/elements/_data/**", "previews/**"],
        rules: { "@next/next/no-img-element": "off" },
    },
];
