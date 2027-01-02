import { fileURLToPath } from "node:url";

/** The full path of a file or a package this preset uses. */
const pathOf = (name) => fileURLToPath(import.meta.resolve(name));

/**
 * Prettier options for the linen-ui workspace.
 *
 * Use this as the `prettier` field in `package.json`, or as the default
 * export of a Prettier config file. `tabWidth` is 4, matching
 * `.editorconfig`. The other format options are Prettier 3 defaults, written
 * here so a later Prettier release keeps the same format. The object is static:
 * it ignores the environment, the working directory, and `.editorconfig`.
 * Applying it replaces Prettier's default indent of 2.
 *
 * `prettier-plugin-tailwindcss` puts class names in the order of Tailwind CSS,
 * and `class-constants.js` does the same in a constant. Test files are left
 * out, because the order of the classes is what some of them test. In every
 * file, `first-line.js` starts a text in quotes on the line it belongs to.
 *
 * @type {import("prettier").Config}
 * @example
 * import prettierConfig from "@repo/prettier-config";
 */
const prettierConfig = {
    semi: true,
    singleQuote: false,
    trailingComma: "all",
    printWidth: 80,
    arrowParens: "always",
    tabWidth: 4,
    plugins: [pathOf("./first-line.js")],
    overrides: [
        {
            // With a slash, the paths are compared and not only the names.
            files: "**/*",
            excludeFiles: "**/tests/**",
            options: {
                // This list replaces the one above.
                plugins: [
                    pathOf("prettier-plugin-tailwindcss"),
                    pathOf("./class-constants.js"),
                    pathOf("./first-line.js"),
                ],
                tailwindStylesheet: pathOf("./tailwind.css"),
                tailwindFunctions: ["cn"],
            },
        },
    ],
};

export default prettierConfig;
