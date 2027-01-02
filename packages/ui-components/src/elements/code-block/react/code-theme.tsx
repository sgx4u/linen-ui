/** The colors and the font of the CodeBlocks on the page: the themes of `@sgx4u/code`. */

import { use, type ReactElement } from "react";
import { loadCodeTheme } from "@sgx4u/code";
import type { CodeBlockThemeType } from "../core/code-block-definition.js";

/** The CSS of a theme, and that of the font it brings. */
type LoadedThemeType = { readonly colors: string; readonly font: string };

/** Each theme that a CodeBlock has asked for. */
const themes = new Map<CodeBlockThemeType, Promise<LoadedThemeType>>();

/**
 * Loads the CSS of a theme, once for the page. Code whose theme cannot be loaded
 * stays plain.
 *
 * It colors the CodeBlocks that name the theme: in `data-code-theme`, or in
 * `data-code-dark-theme` for one inside `.dark`. The CSS is in the `components`
 * layer, so a class of the app wins over it. It can come before the stylesheet of
 * the app, so it names the layers of Tailwind CSS in their order.
 * `--code-background` is the background, for what stands beside the code, and
 * `--code-font` replaces the font. In the dark mode of the app, the `dark` theme
 * has the background of a card.
 *
 * The `@font-face` rules at the end of a theme are the same in every one, and
 * count only outside a selector, so they are apart.
 */
function loadTheme(theme: CodeBlockThemeType): Promise<LoadedThemeType> {
    const loaded =
        themes.get(theme) ??
        loadCodeTheme({ theme }).then(
            (css) => {
                const [rules = "", ...fonts] = css.split(/^(?=@font-face)/m);
                const colors = rules
                    .replace(
                        /background:([^;}]+)/,
                        "--code-background:$1;background:var(--code-background)",
                    )
                    .replace(
                        /font-family:([^;}]+)/,
                        "font-family:var(--code-font,$1)",
                    );

                // The usual dark theme lies on the cards of the app.
                const onCard =
                    theme === "dark"
                        ? "[data-code-dark-theme=dark]:is(.dark *) .code-block{--code-background:var(--card)}"
                        : "";

                return {
                    colors: `@layer theme,base,components,utilities;@layer components{[data-code-theme=${theme}]:not(.dark *),[data-code-dark-theme=${theme}]:is(.dark *){${colors}}${onCard}}`,
                    font: fonts.join(""),
                };
            },
            () => ({ colors: "", font: "" }),
        );
    themes.set(theme, loaded);

    return loaded;
}

/**
 * Renders the colors of a theme, and its font unless the code has another one.
 * React puts each in the `head` once, however many CodeBlocks have it. It waits
 * for the theme, so it goes in a `Suspense`.
 *
 * @example
 * <Suspense><CodeTheme theme="midnight" /></Suspense>
 */
export function CodeTheme({
    theme,
    withFont = true,
}: {
    /** The theme to load, such as `midnight`. */
    readonly theme: CodeBlockThemeType;
    /**
     * Whether the page gets the font of the theme.
     * @defaultValue `true`
     */
    readonly withFont?: boolean | undefined;
}): ReactElement {
    const { colors, font } = use(loadTheme(theme));

    return (
        <>
            <style href={`linen-code-theme-${theme}`} precedence="default">
                {colors}
            </style>
            {withFont && font !== "" && (
                <style href="linen-code-font" precedence="default">
                    {font}
                </style>
            )}
        </>
    );
}
