import "server-only";

import { blendColors, formatColor, getContrastRatio } from "@sgx4u/color";

import type { ColorValueType, PaletteGroupType } from "../_types/colors.type";

import { loadCode } from "@/app/docs/_utils/load-code.util";
import { COLOR_GROUPS } from "../_data/colors.data";

type ThemeType = "light" | "dark";

/** Reads the variables of a block of the stylesheet, by their name. */
function readBlock(css: string, selector: string): Map<string, string> {
    const start = css.indexOf(`\n${selector} {`);
    const block = css.slice(start, css.indexOf("\n}", start));

    return new Map(
        [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(
            ([, name = "", value = ""]) => [name, value],
        ),
    );
}

/** Reads the colors of both themes. The dark one has what it does not change. */
function readThemes(): Record<ThemeType, Map<string, string>> {
    const css = loadCode("../../packages/ui-core/styles/globals.css");
    const light = readBlock(css, ":root");

    return { light, dark: new Map([...light, ...readBlock(css, ".dark")]) };
}

/** Gives a color of a theme as it is written, with no variable left in it. */
function getValue(variables: Map<string, string>, name: string): string {
    const value = (variables.get(name) ?? "").replace(
        /var\(--([\w-]+)\)/g,
        (_, other: string) => getValue(variables, other),
    );
    // A color that is mixed with nothing is the same one, seen through.
    const [, color, share] =
        /^color-mix\(in oklab, oklch\((.+)\) (\d+%), transparent\)$/.exec(
            value,
        ) ?? [];

    return color === undefined ? value : `oklch(${color} / ${share})`;
}

/** Gives every color of the theme in its group, in light and in dark. */
export function getPalette(): Array<PaletteGroupType> {
    const themes = readThemes();
    const toValue = (theme: ThemeType, name: string): ColorValueType => {
        const oklch = getValue(themes[theme], name);
        const hex = formatColor({ color: oklch, format: "hex" });
        const solid = blendColors({
            foreground: oklch,
            background: getValue(themes[theme], "background"),
        });
        const shown = solid && formatColor({ color: solid, format: "hex" });
        if (hex === undefined || shown === undefined)
            throw new Error(`The theme has no color "${name}".`);

        return { oklch, hex, shown };
    };

    return COLOR_GROUPS.map((group) => ({
        ...group,
        colors: group.colors.map(({ name, job, className }) => ({
            name,
            job,
            className:
                className ??
                `${/(?:foreground|-dark)$/.test(name) && !/^(?:primary|muted)-dark$/.test(name) ? "text" : "bg"}-${name}`,
            light: toValue("light", name),
            dark: toValue("dark", name),
        })),
    }));
}

/** Gives the contrast of some words on what is behind them, as "7.1". */
export function getContrast(
    theme: ThemeType,
    words: string,
    behind: string,
): string {
    const variables = readThemes()[theme];
    const ratio = getContrastRatio({
        foreground: getValue(variables, words),
        background: getValue(variables, behind),
    });

    // Rounded down, so no pair looks better than it is.
    return (Math.floor((ratio ?? 0) * 10) / 10).toFixed(1);
}

/** Gives the styles of some words on what is behind them, in one theme. */
export function getPairStyle(
    theme: ThemeType,
    words: string,
    behind: string,
): { color: string; backgroundColor: string } {
    const variables = readThemes()[theme];

    return {
        color: getValue(variables, words),
        backgroundColor: getValue(variables, behind),
    };
}
