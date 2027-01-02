import { expect, test } from "vitest";
import { loadCodeTheme } from "@sgx4u/code";
import {
    backgroundColors,
    backgroundItemColors,
    codeDiffPartClassName,
    heatmapPartClassName,
    resizableGripClassName,
    selectionAreaItemClassName,
} from "../../core.js";
import {
    colorNames,
    contrast,
    hexOf,
    washOf,
    themeNames,
} from "./theme-colors.js";
import {
    parseClass,
    classEntries,
    type ClassEntryType,
} from "./class-table.js";

/**
 * Checks the contrast of the default Theme by WCAG 2.2: 4.5 or more for
 * text, and 3 or more for a fill on its track and for a focus ring
 * (1.4.11). The pairs are read from every class list of the class table:
 * each `text-<color>` on the page surfaces and on every fill of the same
 * element, and on a fill with no text color the text it takes from the page.
 * `textColors` lists the main colors that must also read as text on the page
 * surfaces.
 */

/** The text colors that are for one fill only, and never for the page. */
const isOnFillOnly = (token: string): boolean =>
    ["light", "dark", "background"].includes(token) ||
    (token.endsWith("-foreground") && token !== "muted-foreground");

/** Components whose `text-<color>` is a fill drawn with currentColor. */
const graphicalComponents = new Set(["Progress"]);

/** Components whose fill never has text on it, or has a test of its own. */
const textlessComponents = new Set([
    "Backdrop",
    "Background",
    "Checkbox",
    "Progress",
    "Radio",
    "Resizable",
    "Separator",
    "Switch",
]);

/** Parts whose fill never has text on it. */
const textlessParts = new Set([
    "dot",
    "mark",
    "input",
    "track",
    "line",
    "connector",
    "nowLine",
]);

/** Fills with no text on them: the dot of a page, and the box of a video. */
const textlessFills = new Set(["Questionnaire: primary", "MediaPlayer: dark"]);

/** Whether the text on an element takes its color from the page. */
function inheritsText(entry: ClassEntryType): boolean {
    return (
        !textlessComponents.has(entry.component) &&
        !textlessParts.has(entry.part) &&
        !tokensOf(entry.classes.map(parseClass), "text").some(
            ({ prefixes }) => prefixes.length === 0,
        )
    );
}

/** The prefixes of a class that fills an element, a gradient's included. */
const fillKinds = ["bg", "from", "via", "to"] as const;

/** Two colors that are drawn one on the other. */
type PairType = {
    /** The Component and the two colors, one key per pair. */
    readonly key: string;
    /** The color Token in front: text, a fill or a ring. */
    readonly text: string;
    /** The color Token behind it, which may be see-through. */
    readonly background: string;
    /** The contrast ratio the pair must reach. */
    readonly minimum: number;
};

/** The classes that write a color Token with one of these prefixes. */
function tokensOf(
    classes: readonly ReturnType<typeof parseClass>[],
    kind: "text" | "bg" | "from" | "via" | "to" | "outline" | "stroke",
): readonly { readonly token: string; readonly prefixes: readonly string[] }[] {
    return classes.flatMap(({ prefixes, utility }) => {
        const token = utility.slice(kind.length + 1);
        const [color = ""] = token.split("/");

        return utility.startsWith(`${kind}-`) && colorNames.includes(color)
            ? [{ token, prefixes }]
            : [];
    });
}

/**
 * The pairs of one element: each text color, or the `foreground` it takes
 * from the page, on the page surfaces and on its own fills, and each ring
 * color on the surfaces. For a Component in `graphicalComponents`, the text
 * color is a fill, paired with its tracks only.
 */
function pairsOf(entry: ClassEntryType): readonly PairType[] {
    const parsed = entry.classes.map(parseClass);
    const texts = [
        ...tokensOf(parsed, "text"),
        ...(inheritsText(entry) ? [{ token: "foreground", prefixes: [] }] : []),
    ];
    // What ::before, ::after or ::backdrop draws is not a surface for text.
    const fills = fillKinds
        .flatMap((kind) => tokensOf(parsed, kind))
        .filter(
            ({ token, prefixes }) =>
                // A wash with a number is of a code block, whose page has the
                // colors of the code theme and not those of the theme.
                !token.includes("/") &&
                !["before", "after", "backdrop"].some((part) =>
                    prefixes.includes(part),
                ),
        );
    const pairs: PairType[] = [];

    for (const text of texts) {
        if (graphicalComponents.has(entry.component)) {
            for (const fill of [...fills, ...tokensOf(parsed, "stroke")]) {
                pairs.push({
                    key: `${entry.component}: ${entry.part} ${text.token} fill on ${fill.token} track`,
                    text: text.token,
                    background: fill.token,
                    minimum: 3,
                });
            }
            continue;
        }

        if (!isOnFillOnly(text.token)) {
            for (const surface of ["background", "card"]) {
                pairs.push({
                    key: `${entry.component}: ${text.token} on ${surface}`,
                    text: text.token,
                    background: surface,
                    minimum: 4.5,
                });
            }
        }

        for (const fill of fills) {
            // Under one prefix, the text of that prefix is the one on the fill.
            const under = fill.prefixes.join(":");
            if (
                text.token === "foreground" &&
                textlessFills.has(`${entry.component}: ${fill.token}`)
            )
                continue;
            if (
                under !== text.prefixes.join(":") &&
                texts.some(({ prefixes }) => prefixes.join(":") === under)
            ) {
                continue;
            }
            // Tailwind CSS writes `hover:` before the state of an attribute, so
            // the fill of that state covers the one of the pointer.
            if (
                under === "hover" &&
                text.prefixes.some((prefix) => prefix.startsWith("aria-")) &&
                fills.some(
                    ({ prefixes }) =>
                        prefixes.join(":") === text.prefixes.join(":"),
                )
            ) {
                continue;
            }

            pairs.push({
                key: `${entry.component}: ${text.token} on ${fill.token}`,
                text: text.token,
                background: fill.token,
                minimum: 4.5,
            });
        }
    }

    // A focus ring is a graphical object, and it is drawn on the page.
    for (const ring of tokensOf(parsed, "outline")) {
        // It is drawn on the dark backdrop of a Lightbox, never on a surface.
        if (ring.token === "light") continue;
        // An outline with no state is an edge, such as that of a dragged cell.
        if (ring.prefixes.length === 0) continue;
        for (const surface of ["background", "card"]) {
            pairs.push({
                key: `${entry.component}: ${ring.token} outline on ${surface}`,
                text: ring.token,
                background: surface,
                minimum: 3,
            });
        }
    }

    return pairs;
}

/** Every pair the classes write, one for each key. */
const classPairs: readonly PairType[] = [
    ...new Map(
        classEntries.flatMap(pairsOf).map((pair) => [pair.key, pair]),
    ).values(),
];

/**
 * The contrast ratio of the pair's colors in `theme`. A wash is measured on
 * each page surface, and the lowest ratio counts.
 */
function ratioOf(theme: string, pair: PairType): number {
    const { color, part } = washOf(theme, pair.background);

    return Math.min(
        ...["background", "card"].map((surface) =>
            contrast(
                hexOf(theme, pair.text),
                blendedColor(color, part, hexOf(theme, surface)),
            ),
        ),
    );
}

/** The colors that must read as text on the page surfaces. */
const textColors = [
    "foreground",
    "muted-foreground",
    "primary",
    "secondary-dark",
    "success-dark",
    "warn-dark",
    "danger-dark",
];

test("the contrast formula gives the known ratios", () => {
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
});

test.each(themeNames)(
    "the main colors read as text on the page surfaces in the %s Theme",
    (theme) => {
        for (const surface of ["background", "card"]) {
            for (const name of textColors) {
                const ratio = contrast(
                    hexOf(theme, name),
                    hexOf(theme, surface),
                );

                expect(
                    ratio,
                    `${theme} ${name} on ${surface}`,
                ).toBeGreaterThanOrEqual(4.5);
            }
        }
    },
);

test("the classes are read: text, fills, tracks and rings are found", () => {
    const keys = classPairs.map((pair) => pair.key);

    for (const expected of [
        "Badge: muted-foreground on muted",
        "Progress: root danger fill on muted-accent track",
        "Progress: track danger fill on muted-light track",
        "Link: secondary-dark on background",
        "Button: primary outline on background",
        "Button: primary-dark on primary-accent",
    ]) {
        expect(keys, expected).toContain(expected);
    }

    // A fill's own foreground is not asked to read on the page.
    expect(keys).not.toContain("Badge: primary-foreground on background");
});

test.each(themeNames)(
    "every color the classes write passes in the %s Theme",
    (theme) => {
        const low = classPairs.flatMap((pair) => {
            const ratio = ratioOf(theme, pair);

            return ratio < pair.minimum
                ? [`${pair.key} is ${ratio.toFixed(2)}, not ${pair.minimum}`]
                : [];
        });

        expect(low).toEqual([]);
    },
);

test("the foreground of a fill is with that fill on the same element", () => {
    for (const { source, part, classes } of classEntries) {
        // The fill of a strong cell of a Heatmap is its style, tested below.
        if (source === "heatmapPartClassName" && part === "strong") continue;

        const parsed = classes.map(parseClass);
        const texts = tokensOf(parsed, "text").map(({ token }) => token);
        if (!texts.some(isOnFillOnly)) continue;

        expect(
            fillKinds.flatMap((kind) => tokensOf(parsed, kind)),
            `${source} ${part}`,
        ).not.toEqual([]);
    }
});

test.each(themeNames)(
    "a number reads on the strongest cell of a Heatmap in the %s Theme",
    (theme) => {
        expect(heatmapPartClassName("strong")).toBe("text-background");
        expect(
            // The `color` a Heatmap has by itself.
            contrast(hexOf(theme, "background"), hexOf(theme, "tone-2-dark")),
        ).toBeGreaterThanOrEqual(4.5);
    },
);

/** The color a wash of `part` percent of one hex color gives on another. */
function blendedColor(color: string, part: number, behind: string): string {
    /** The red, green and blue of a hex color. */
    const channels = (hex: string) =>
        [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
    const back = channels(behind);

    return `#${channels(color)
        .map((value, at) =>
            Math.round(
                (value * part + (back[at] as number) * (100 - part)) / 100,
            )
                .toString(16)
                .padStart(2, "0"),
        )
        .join("")}`;
}

test.each(themeNames)(
    "the text of the page reads on each color of the Background in the %s Theme",
    (theme) => {
        for (const name of [
            ...backgroundColors,
            ...backgroundItemColors.flat(),
        ]) {
            const [, token = "", part] =
                /^bg-([a-z\d-]+)(?:\/(\d+))?$/.exec(name) ?? [];
            const wash = blendedColor(
                hexOf(theme, token),
                Number(part ?? 100),
                hexOf(theme, "background"),
            );

            expect(
                contrast(hexOf(theme, "foreground"), wash),
                name,
            ).toBeGreaterThanOrEqual(4.5);
        }
    },
);

test.each(themeNames)(
    "the grip of a handle stands out from the page by 3 or more in the %s Theme",
    (theme) => {
        const page = hexOf(theme, "background");
        const marks = [[resizableGripClassName("row"), "text"]] as const;

        for (const [classes, kind] of marks) {
            const [, token = "", part = "100"] =
                new RegExp(`(?:^| )${kind}-([a-z-]+)(?:/(\\d+))?(?: |$)`).exec(
                    classes,
                ) ?? [];
            const color = blendedColor(hexOf(theme, token), Number(part), page);

            expect(
                contrast(color, page),
                `${theme} ${token}/${part}`,
            ).toBeGreaterThanOrEqual(3);
        }
    },
);

test.each(themeNames)(
    "a link and every status color read on a picked item in the %s Theme",
    (theme) => {
        const picked = selectionAreaItemClassName()
            .split(" ")
            .flatMap(
                (name) => /^aria-selected:bg-([a-z-]+)$/.exec(name)?.[1] ?? [],
            );
        expect(picked).toHaveLength(1);

        for (const name of textColors) {
            expect(
                contrast(hexOf(theme, name), hexOf(theme, picked[0] as string)),
                `${theme} ${name}`,
            ).toBeGreaterThanOrEqual(4.5);
        }
    },
);

test.each(themeNames)(
    "the color of the words in an empty field reads, and a pair that does not is found, in the %s Theme",
    (theme) => {
        const fake: ClassEntryType = {
            source: "fake",
            component: "Input",
            part: "root",
            classes: [
                "bg-background",
                "text-input-placeholder",
                "placeholder:text-muted",
            ],
        };
        const pairs = pairsOf(fake);

        expect(pairs.map((pair) => pair.key)).toContain("Input: input-placeholder on background");
        expect(
            pairs
                .filter((pair) => ratioOf(theme, pair) < pair.minimum)
                .map((pair) => pair.text),
        ).toContain("muted");
        expect(
            pairs
                .filter((pair) => ratioOf(theme, pair) < pair.minimum)
                .map((pair) => pair.text),
        ).not.toContain("input-placeholder");
    },
);

test.each(["light", "dark"] as const)(
    "the code of a CodeDiff in the %s theme reads on the lines that changed",
    async (theme) => {
        const css = await loadCodeTheme({ theme, font: "monospace" });
        const [page = "", ...colors] = [
            ...new Set(css.match(/#[\da-f]{6}\b/gi)),
        ];
        // The dark theme lies on the card of the app.
        const behind = theme === "dark" ? hexOf(theme, "card") : page;
        const low = (["delete", "insert"] as const).flatMap((line) => {
            const [, token = "", part] =
                /^bg-(\w+)\/(\d+)$/.exec(codeDiffPartClassName(line)) ?? [];
            const wash = blendedColor(
                hexOf(theme, token),
                Number(part),
                behind,
            );

            return colors
                .filter((color) => contrast(color, wash) < 4.5)
                .map((color) => `${color} on ${line}`);
        });

        expect(colors.length).toBeGreaterThan(8);
        expect(low).toEqual([]);
    },
);
