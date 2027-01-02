/**
 * The colors of the theme and the WCAG 2.2 contrast ratio, for the tests that
 * read class names against the theme.
 */

import { formatColor, getContrastRatio } from "@sgx4u/color";
// @ts-expect-error -- Vite reads the text; this package has no Vite types.
import css from "linen-ui/styles/globals.css?raw";

/** The variables of each Theme, by name, as the stylesheet writes them. */
const themes: Readonly<Record<string, Readonly<Record<string, string>>>> = {
    light: variablesOf(":root"),
    dark: variablesOf(".dark"),
};

/** The names of the two Themes. */
export const themeNames: readonly string[] = ["light", "dark"];

/** The names of the colors of the theme, such as `muted`. */
export const colorNames: readonly string[] = [
    ...(css as string).matchAll(/--color-([\w-]+):/g),
].map(([, name = ""]) => name);

/** The variables of the rule that starts with `selector`. */
function variablesOf(selector: string): Readonly<Record<string, string>> {
    const [, rule = ""] = (css as string).split(`\n${selector} {`);
    const [body = ""] = rule.split("\n}");

    return Object.fromEntries(
        [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(
            ([, name = "", value = ""]) => [name, value],
        ),
    );
}

/** The hex of a color of a Theme, following `var()`. */
export function hexOf(theme: string, name: string): string {
    const value = themes[theme]?.[name] ?? "";
    const [, other] = /^var\(--([\w-]+)\)$/.exec(value) ?? [];
    if (other !== undefined) return hexOf(theme, other);

    const hex = formatColor({ color: value, format: "hex" });
    if (hex === undefined) throw new Error(`${name} is not a color.`);

    return hex;
}

/**
 * The solid color and the part of 100 of a see-through color of a Theme, such
 * as `glass`. Any other color is all there.
 */
export function washOf(
    theme: string,
    name: string,
): { readonly color: string; readonly part: number } {
    const [, token, part] =
        /^color-mix\(in oklab, var\(--([\w-]+)\) (\d+)%, transparent\)$/.exec(
            themes[theme]?.[name] ?? "",
        ) ?? [];

    return token === undefined
        ? { color: hexOf(theme, name), part: 100 }
        : { color: hexOf(theme, token), part: Number(part) };
}

/** The WCAG contrast ratio of two colors. */
export function contrast(one: string, other: string): number {
    return getContrastRatio({ foreground: one, background: other }) ?? 0;
}
