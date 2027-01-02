import { expect, test } from "vitest";
import {
    classHelperNames,
    definitions,
    isDefinition,
    isSeeThrough,
    parseClass,
    classEntries,
} from "./class-table.js";
import { colorNames } from "./theme-colors.js";

test("every exported class helper is read by the class table", () => {
    const covered = new Set(classEntries.map((item) => item.source));

    expect(classHelperNames().filter((name) => !covered.has(name))).toEqual([]);
});

test("every Definition file is exported from the components index", async () => {
    // Vite expands the glob; this package has no Vite types for it.
    // @ts-expect-error -- `glob` is not on `ImportMeta` without `vite/client`.
    const files: Record<string, () => Promise<unknown>> = import.meta.glob("../../{elements,modules}/*/core/*-definition.ts");
    const names: string[] = [];

    for (const load of Object.values(files)) {
        for (const value of Object.values((await load()) as object)) {
            if (isDefinition(value)) names.push(value.name);
        }
    }

    expect(names.sort()).toEqual(definitions.map(({ name }) => name).sort());
    expect(new Set(names).size).toBe(names.length);
});

/** What Tailwind CSS has after a color prefix that is not a color of a theme. */
const utilityWithNoColor =
    /^(\d*(xxs|xs|sm|md|base|lg|xl)|\d+%?|[trblsexy]|offset-\d+|inherit|current|transparent|start|center|end|justify|left|right|top|bottom|cover|contain|no-repeat|collapse|separate|spacing-.+|none|hidden|solid|dashed|dotted|inset|size-\[.+\]|\[(Highlight|HighlightText|ButtonText|ButtonBorder|CanvasText|Canvas|GrayText|Mark|MarkText)\]|wrap|nowrap|balance|pretty|ellipsis|double|linear-to-\w+|radial-\[.+\]|\[(repeating-linear|linear|conic|radial)-gradient.+\]|\[[\d.]+rem\])$/;

test("every color a class names is a Token of the theme", () => {
    const tokens = new Set(colorNames);
    const unknown: string[] = [];
    for (const { source, classes } of classEntries) {
        for (const name of classes) {
            const color =
                /^(?:bg|text|border|outline|fill|stroke|from|via|to|ring|shadow|decoration|divide|accent|caret)-(?:[trblsexy]-)?([^/]+)/.exec(
                    parseClass(name).utility,
                )?.[1];
            if (color === undefined || utilityWithNoColor.test(color)) continue;
            // A variable of the Component, which holds a Token.
            if (color.startsWith("(--")) continue;
            // A code block mixes its marks out of the color of its words.
            if (/^code(Block|Diff)/.test(source)) continue;
            // The sizes of a shadow, or the angle of a gradient.
            if (/^(\[(inset_)?-?\d|linear-\d)/.test(color)) continue;

            // A picture that does not fill the player stands on black.
            if (source.startsWith("MediaPlayer") && color === "black") continue;

            if (!tokens.has(color)) unknown.push(`${source}: ${name}`);
        }
    }

    expect(unknown).toEqual([]);
});

/** A utility that takes the outline away, and the focus ring with it. */
const noOutline = /^(outline-(none|hidden|0|transparent)|\[outline.*\])$/;

test("no class list takes the outline away from the keys", () => {
    for (const item of classEntries) {
        // The box around the field, the icon or the column shows its focus,
        // a part of a time turns to the main color, and the box of a CodeBlock
        // has the outline of its code. A tag has the one of its button.
        if (
            /^(inputGroupField|commandInput|searchExpandButton|timeColumn|timePart|codeBlockPart)ClassName$/.test(
                item.source,
            ) ||
            (item.source === "tagsInputPartClassName" && item.part === "remove")
        ) {
            continue;
        }

        // Its border takes the place of the outline, in the color of its state.
        const byBorder = item.classes.some((name) =>
            /^(has-|peer-)?focus-visible:(data-current:)?border-(primary|success|warn|danger)$/.test(
                name,
            ),
        );
        const bare = item.classes.filter(
            (name) =>
                !byBorder &&
                noOutline.test(parseClass(name).utility) &&
                // The current item in the list has the outline then.
                !name.includes(":has-data-current:") &&
                // The mark is there only after a press of the pointer.
                !name.startsWith("in-data-pointer-input:"),
        );

        expect(bare, `${item.source} ${item.part}`).toEqual([]);
    }
});

/** The prefixes under which an element may be see-through. */
const fades =
    /disabled|^starting$|^not-open$|^data-(?:leaving|behind|hidden)$|^not-data-shown$|^group-data-idle\/player$|^data-\[state=closed\]$/;

test("no text color is see-through, so its contrast is the Token's", () => {
    for (const { source, part, classes } of classEntries) {
        const parsed = classes.map(parseClass);
        const seeThrough = parsed.filter(
            ({ prefixes, utility }) =>
                isSeeThrough(utility, "text") ||
                // WCAG leaves out disabled controls, and a layer that comes or goes
                // is see-through for a moment. The words of a Toast behind another one
                // are not shown, and neither are those behind a loader. The other
                // parts hold no text.
                (!prefixes.some((prefix) => fades.test(prefix)) &&
                    ![
                        "image",
                        "picture",
                        "mark",
                        "input",
                        "hidden",
                        "remove",
                    ].includes(part) &&
                    utility.startsWith("opacity-") &&
                    utility !== "opacity-100"),
        );

        expect(seeThrough, source).toEqual([]);
    }
});

/**
 * Whether the classes under `prefix` draw a ring: a width, a gap outside or
 * inside the element, and a color.
 */
function hasFocusRing(classes: readonly string[], prefix: string): boolean {
    const ring = classes
        .map(parseClass)
        .filter((name) => name.prefixes.join(":") === prefix)
        .map((name) => name.utility);

    return (
        ring.includes("outline-2") &&
        (ring.includes("outline-offset-2") ||
            ring.includes("-outline-offset-2")) &&
        ring.some((utility) => /^outline-(primary|foreground)$/u.test(utility))
    );
}

test.each([
    ["buttonClassName", "focus-visible"],
    ["linkClassName", "focus-visible"],
    ["resizableHandleClassName", "focus-visible"],
    ["scrollAreaClassName", "focus-visible"],
    ["selectionAreaClassName", "focus-visible"],
    ["selectionAreaItemClassName", "in-focus:data-current"],
    ["dialogClassName", "[&_button:focus-visible]"],
])("%s writes a focus ring under %s", (source, prefix) => {
    const written = classEntries.filter((entry) => entry.source === source);
    expect(written.length).toBeGreaterThan(0);

    for (const { classes } of written) {
        expect(hasFocusRing(classes, prefix), classes.join(" ")).toBe(true);
    }
});

/**
 * Components whose every button is a styled Button, or has the look of an Input,
 * which bring the ring.
 */
const drawnWithButton = new Set([
    "Alert",
    "Checkpoint",
    "NavigationMenuItem",
    "TraceItem",
    "PromptInput",
    "Questionnaire",
    "DateTimePicker",
    "DualListbox",
    "LiquidHeart",
    "ButtonModule",
    "SearchExpand",
    "Select",
    "ActionDial",
    "Toast",
    "Tour",
    "NumberInput",
    "OverflowList",
    "PasswordInput",
    "PhoneInput",
    "ShowMore",
    "TagsInput",
    "TreeSelect",
]);

test("every Component with a button or a link writes a focus ring", () => {
    const controls = definitions.filter(
        ({ name, parts }) =>
            !drawnWithButton.has(name) &&
            parts.some(
                ({ element }) => element === "button" || element === "a",
            ),
    );
    expect(controls).not.toEqual([]);

    for (const { name } of controls) {
        const hasRing = classEntries.some(
            ({ component, classes }) =>
                component === name &&
                (hasFocusRing(classes, "focus-visible") ||
                    hasFocusRing(classes, "[&_button:focus-visible]")),
        );

        expect(hasRing, name).toBe(true);
    }
});

test("a class is parsed into its prefixes and its utility", () => {
    expect(parseClass("hover:data-[a:b]:text-x")).toEqual({
        prefixes: ["hover", "data-[a:b]"],
        utility: "text-x",
    });
    expect(parseClass("!text-x")).toEqual(parseClass("text-x!"));
    expect(parseClass("!text-x")).toEqual({ prefixes: [], utility: "text-x" });
});
