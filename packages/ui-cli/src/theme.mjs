/**
 * Theme presets: a few choices, a short code that holds them, and the CSS they
 * come to. It is pure, so the theme page of the website uses it too, and a code
 * made there gives the same CSS here.
 */

import { neutralCount, palette, steps } from "./palette.mjs";

/**
 * The choices of a theme.
 *
 * @typedef {object} ThemeType
 * @property {string} neutral The grey of the page, the words and the borders.
 * @property {string} primary The color of the main actions: a grey or a hue.
 * @property {string} secondary The color of highlights and focus: a grey or a hue.
 * @property {string} radius How round the corners are.
 * @property {string} font The font of the page.
 */

/** Every scale a color can be chosen from, the greys first. */
export const themeColors = Object.keys(palette);

/** The greys, which the page itself can be made of. */
export const themeNeutrals = themeColors.slice(0, neutralCount);

/**
 * How round the corners are, by name. A box adds 4px to the radius, so `none`
 * takes them away first.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const themeRadii = {
    none: "calc(0rem - 4px)",
    small: "0.25rem",
    medium: "0.5rem",
    large: "0.75rem",
    full: "1rem",
};

/**
 * The fonts, by name. Each is a list of fonts that come with a computer or a
 * phone, so none is downloaded. `default` leaves the font of the app alone.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const themeFonts = {
    default: "",
    system: "system-ui, sans-serif",
    humanist: 'Seravek, "Gill Sans Nova", Ubuntu, Calibri, "DejaVu Sans", source-sans-pro, sans-serif',
    rounded: 'ui-rounded, "Hiragino Maru Gothic ProN", Quicksand, Comfortaa, Manjari, "Arial Rounded MT Bold", Calibri, source-sans-pro, sans-serif',
    serif: 'Charter, "Bitstream Charter", "Sitka Text", Cambria, serif',
    mono: 'ui-monospace, "Cascadia Code", "Source Code Pro", Menlo, Consolas, "DejaVu Sans Mono", monospace',
};

/**
 * The fields of a code, in its order, with the values each can have. A code
 * holds the place of a value, so a new value goes at the end of its list.
 *
 * @type {readonly (readonly [keyof ThemeType, readonly string[]])[]}
 */
const fields = [
    ["neutral", themeNeutrals],
    ["primary", themeColors],
    ["secondary", themeColors],
    ["radius", Object.keys(themeRadii)],
    ["font", Object.keys(themeFonts)],
];

/** What a code starts with: the version of its format. */
const codeVersion = "a";

/**
 * The ready-made themes, by name. `default` is the theme the package ships.
 *
 * @type {Readonly<Record<string, ThemeType>>}
 */
export const themePresets = {
    default: {
        neutral: "neutral",
        primary: "zinc",
        secondary: "indigo",
        radius: "medium",
        font: "default",
    },
    ocean: {
        neutral: "slate",
        primary: "blue",
        secondary: "cyan",
        radius: "medium",
        font: "default",
    },
    forest: {
        neutral: "olive",
        primary: "emerald",
        secondary: "lime",
        radius: "large",
        font: "default",
    },
    sunset: {
        neutral: "stone",
        primary: "orange",
        secondary: "rose",
        radius: "large",
        font: "default",
    },
    blossom: {
        neutral: "mauve",
        primary: "pink",
        secondary: "violet",
        radius: "full",
        font: "rounded",
    },
    grape: {
        neutral: "zinc",
        primary: "violet",
        secondary: "fuchsia",
        radius: "medium",
        font: "default",
    },
    editorial: {
        neutral: "taupe",
        primary: "taupe",
        secondary: "red",
        radius: "small",
        font: "serif",
    },
    terminal: {
        neutral: "mist",
        primary: "teal",
        secondary: "amber",
        radius: "none",
        font: "mono",
    },
};

/** @type {ThemeType} */
const defaultTheme = /** @type {any} */ (themePresets["default"]);

/**
 * The short code of a theme.
 *
 * @param {ThemeType} theme
 * @returns {string} Six letters and digits.
 * @example
 * encodeTheme(themePresets.ocean) // "a3jh20"
 */
export function encodeTheme(theme) {
    return (
        codeVersion +
        fields
            .map(([field, values]) =>
                Math.max(0, values.indexOf(theme[field])).toString(36),
            )
            .join("")
    );
}

/**
 * The theme of a code or of the name of a preset.
 *
 * @param {string} given Such as `a3jh20` or `ocean`, in any letter case.
 * @returns {ThemeType | undefined} Nothing when it is neither.
 * @example
 * decodeTheme("ocean")?.primary // "blue"
 */
export function decodeTheme(given) {
    const code = given.trim().toLowerCase();
    if (Object.hasOwn(themePresets, code)) return themePresets[code];
    if (code.length !== fields.length + 1 || !code.startsWith(codeVersion)) {
        return undefined;
    }

    const entries = fields.map(([field, values], place) => [
        field,
        values[Number.parseInt(code.charAt(place + 1), 36)],
    ]);

    return entries.some(([, value]) => value === undefined)
        ? undefined
        : Object.fromEntries(entries);
}

/**
 * The name of the preset with the same choices.
 *
 * @param {ThemeType} theme
 * @returns {string | undefined} Nothing for a theme of your own.
 * @example
 * themeName(themePresets.ocean) // "ocean"
 */
export function themeName(theme) {
    const code = encodeTheme(theme);

    return Object.keys(themePresets).find(
        (name) =>
            encodeTheme(/** @type {ThemeType} */ (themePresets[name])) === code,
    );
}

/** The hues that need a darker step, so white words on them can be read. */
const brightHues = new Set([
    "orange",
    "amber",
    "yellow",
    "lime",
    "green",
    "emerald",
    "teal",
    "cyan",
    "sky",
]);

/**
 * One step of a scale as a CSS declaration. A step between two of the scale,
 * such as `750`, is mixed out of them.
 *
 * @param {string} variable Without the two dashes.
 * @param {string} color The scale.
 * @param {number} step Such as `600`.
 * @returns {string}
 */
function declared(variable, color, step) {
    const scale = palette[color] ?? [];
    const after = steps.findIndex((one) => one >= step);
    const name = color.charAt(0).toUpperCase() + color.slice(1);
    let value = scale[after];

    if (steps[after] !== step) {
        const from = steps[after - 1] ?? 0;
        const part = (step - from) / ((steps[after] ?? 0) - from);
        const [low = [], high = []] = [scale[after - 1], value].map((one) =>
            (one?.match(/[\d.]+/g) ?? []).map(Number),
        );
        const [light, strength] = [0, 1].map((at) =>
            Number(
                ((low[at] ?? 0) * (1 - part) + (high[at] ?? 0) * part).toFixed(
                    3,
                ),
            ),
        );
        value = `oklch(${light}% ${strength} ${high[2]})`;
    }

    return `--${variable}: ${value}; /* ${name} ${step} */`;
}

/**
 * The steps of a role: itself, then its `dark`, `light` and `accent`.
 *
 * @param {"primary" | "secondary"} role
 * @param {string} color
 * @param {boolean} dark
 * @returns {readonly [number, number, number, number]}
 */
function roleSteps(role, color, dark) {
    const isPrimary = role === "primary";
    if (themeNeutrals.includes(color)) {
        if (dark) return [200, 300, isPrimary ? 100 : 700, 800];

        return isPrimary ? [800, 950, 400, 200] : [800, 950, 200, 100];
    }
    if (dark) return [400, 300, isPrimary ? 100 : 900, 950];

    const [main, darker] = brightHues.has(color) ? [700, 800] : [600, 700];

    return isPrimary ? [main, darker, 400, 100] : [main, darker, 100, 50];
}

/**
 * The declarations of one mode that differ from the theme of the package.
 *
 * @param {ThemeType} theme
 * @param {boolean} dark
 * @returns {string[]}
 */
function modeLines(theme, dark) {
    const { neutral } = theme;
    /** @type {string[]} */
    const lines = [];

    if (neutral !== defaultTheme.neutral) {
        const page = dark
            ? /** @type {const} */ ([
                  ["background", 915],
                  ["background-light", 870],
                  ["foreground", 130],
                  ["muted", 700],
                  ["muted-dark", 520],
                  ["muted-light", 750],
                  ["muted-accent", 800],
                  ["muted-foreground", 375],
                  ["border", 760],
                  ["input-placeholder", 425],
              ])
            : /** @type {const} */ ([
                  ["background-light", 50],
                  ["foreground", 800],
                  ["muted", 300],
                  ["muted-dark", 500],
                  ["muted-light", 200],
                  ["muted-accent", 100],
                  ["muted-foreground", 600],
                  ["input-placeholder", 525],
              ]);
        lines.push(
            ...page.map(([variable, step]) =>
                declared(variable, neutral, step),
            ),
        );
    }

    for (const role of /** @type {const} */ (["primary", "secondary"])) {
        const color = theme[role];
        if (color === defaultTheme[role]) continue;

        const [main, darker, light, accent] = roleSteps(role, color, dark);
        lines.push(
            declared(role, color, main),
            declared(`${role}-dark`, color, darker),
            declared(`${role}-light`, color, light),
            declared(`${role}-accent`, color, accent),
            `--${role}-foreground: var(--background);`,
        );
    }

    if (!dark && theme.radius !== defaultTheme.radius) {
        lines.push(`--radius: ${themeRadii[theme.radius]};`);
    }

    return lines;
}

/**
 * The CSS of a theme: the variables that differ from the theme of the package,
 * for light and for dark, and the font.
 *
 * @param {ThemeType} theme
 * @returns {string} Nothing for the default theme.
 * @example
 * themeCss(themePresets.ocean) // ":root {\n    --background-light: …"
 */
export function themeCss(theme) {
    return /** @type {const} */ ([
        [":root", modeLines(theme, false)],
        [".dark", modeLines(theme, true)],
        // Not a variable, because an app may name its font inside the classes.
        [
            "body",
            theme.font === defaultTheme.font
                ? []
                : [`font-family: ${themeFonts[theme.font]};`],
        ],
    ])
        .filter(([, lines]) => lines.length > 0)
        .map(
            ([selector, lines]) =>
                `${selector} {\n${lines.map((line) => `    ${line}\n`).join("")}}\n`,
        )
        .join("\n");
}

/** The comment after the CSS of a preset in a stylesheet. */
const blockEnd = "/* End of the theme preset. */";

/** The CSS of a preset in a stylesheet, from its comment to `blockEnd`. */
export const presetBlock =
    /\/\* Theme preset ([a-z0-9]+)\. [^\n]*\*\/\r?\n[\s\S]*?\/\* End of the theme preset\. \*\//;

/**
 * The CSS of a theme between two comments, which name it, so the command finds
 * it again.
 *
 * @param {ThemeType} theme
 * @returns {string} Nothing for the default theme.
 * @example
 * themeBlock(themePresets.ocean) // "/* Theme preset a3jh20. …"
 */
export function themeBlock(theme) {
    const css = themeCss(theme);
    if (css === "") return "";

    return `/* Theme preset ${encodeTheme(theme)}. Change it with "npx linen-ui theme". */\n${css}${blockEnd}\n`;
}

/**
 * CSS without its spaces, line breaks and kinds of quotes, which a formatter
 * may change.
 *
 * @param {string} css
 * @returns {string}
 */
function plain(css) {
    return css.replaceAll(/\s+/g, "").replaceAll("'", '"');
}

/** A variable that only the theme sets. */
const themeVariable = "--color-primary-accent:";

/**
 * Whether a stylesheet has the theme of the package, which a preset only
 * changes.
 *
 * @param {string} css Text of the stylesheet.
 * @returns {boolean}
 * @example
 * hasTheme('@import "tailwindcss";') // false
 */
export function hasTheme(css) {
    return css.includes(themeVariable);
}

/**
 * The preset a stylesheet has.
 *
 * @param {string} css Text of the stylesheet.
 * @returns {{ code: string, edited: boolean } | undefined} Whether its CSS was changed by hand, or nothing without a preset.
 * @example
 * presetOf(css)?.code // "a3jh20"
 */
export function presetOf(css) {
    const match = presetBlock.exec(css);
    if (match === null) return undefined;

    const [text, code = ""] = match;
    const theme = decodeTheme(code);

    return {
        code,
        edited: theme === undefined || plain(text) !== plain(themeBlock(theme)),
    };
}

/**
 * The stylesheet with the CSS of a theme at its end, in place of the preset it
 * has.
 *
 * @param {string} css Text of the stylesheet.
 * @param {ThemeType} theme The default theme takes the preset away.
 * @returns {string}
 * @example
 * withPreset(css, themePresets.ocean)
 */
export function withPreset(css, theme) {
    const eol = css.includes("\r\n") ? "\r\n" : "\n";
    const rest = css.replace(presetBlock, "").trimEnd();
    const parts = [rest, themeBlock(theme).trimEnd().replaceAll("\n", eol)];

    return parts.filter((part) => part !== "").join(eol + eol) + eol;
}
