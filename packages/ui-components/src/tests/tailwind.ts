/**
 * Compiles class names with Tailwind CSS and the default Theme, the way an app
 * does. It runs in Node and in the browser.
 */

import { compile } from "tailwindcss";
// @ts-expect-error -- Vite reads the text; this package has no Vite types.
import stylesheet from "tailwindcss/index.css?raw";
// @ts-expect-error -- As above.
import theme from "linen-ui/styles/globals.css?raw";

/**
 * The classes that Tailwind CSS writes no rule for, out of `names`.
 *
 * `peer` and `group` mark an element for others, and the classes that start with
 * `code-` are those the themes of `@sgx4u/code` look for. They have no rule.
 */
export async function unknownClasses(
    names: readonly string[],
): Promise<string[]> {
    const css = (await createCompiler()).build([...names]);
    const written = new Set(
        [...css.matchAll(/\.((?:\\[^\da-f]|\\[\da-f]{1,6} ?|[\w-])+)/gi)].map(
            ([, name = ""]) =>
                name.replaceAll(
                    /\\(?:([\da-f]{1,6}) ?|(.))/gi,
                    (_, code: string | undefined, sign: string) =>
                        code === undefined
                            ? sign
                            : String.fromCodePoint(Number.parseInt(code, 16)),
                ),
        ),
    );

    return names.filter(
        (name) =>
            !written.has(name) &&
            !/^(?:(?:peer|group)(?:\/|$)|code-)/.test(name),
    );
}

/** Starts a compiler. Its `build` gives the CSS of every class passed so far. */
export async function createCompiler(): Promise<{
    build(classes: string[]): string;
}> {
    return compile(theme as string, {
        loadStylesheet: async () => ({
            path: "tailwindcss/index.css",
            base: "/",
            content: stylesheet as string,
        }),
    });
}
