import { expect, test } from "vitest";

/** The source of every Component, without its tests. */
const sources = import.meta.glob(
    [
        "../elements/*/{core,react}/*.{ts,tsx}",
        "../modules/*/{core,react}/*.{ts,tsx}",
    ],
    { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

/** The sizes of words, as written after `text-`. */
const texts = new Set(["xs", "sm", "base", "lg", "xl", "2xl"]);

/** The spaces between things, as written after `gap-` or `space-y-`. */
const gaps = new Set([
    "0",
    "0.5",
    "1",
    "1.5",
    "2",
    "3",
    "4",
    "6",
    "8",
    "12",
    "16",
    // The space of the box around it.
    "[inherit]",
]);

/** The others, each in the one Component that has them on purpose. */
const own: Readonly<Record<string, readonly string[]>> = {
    // The letters and the keys stand in a box of a fixed size.
    avatar: ["text-xxs"],
    "keyboard-shortcut": ["text-xxs"],
    // A `marquee-gap` Prop.
    marquee: ["gap-(--marquee-gap)"],
    // The titles of a page, which the other Components have none of.
    text: ["text-3xl", "text-4xl", "text-5xl"],
    "text-format": ["text-[0.75em]", "text-[0.875em]"],
    // It grows with the text it is in.
    typeset: [
        "text-[0.875em]",
        "text-[0.9em]",
        "text-[1.1em]",
        "text-[1.25em]",
        "text-[1.5em]",
        "text-[2em]",
    ],
};

/** Finds the sizes of words and the spaces a source writes, as classes. */
function sizesIn(source: string): string[] {
    const code = source.replaceAll(/^\s*(?:\*|\/\/|\/\*).*$/gm, "");

    return [
        ...code.matchAll(
            /(?<![\w-])(?:text-(?:xxs|xs|sm|base|lg|\d?xl|\[[\d.]+(?:px|r?em)\])|(?:gap|gap-x|gap-y|space-x|space-y)-(?:[\d.]+|px|\[[^\]]+\]|\([^)]+\)))(?![\w-])/g,
        ),
    ].map(([name]) => name);
}

/** Whether a class is one that every Component may use. */
function isShared(name: string): boolean {
    const value = name.replace(/^(?:text|gap-[xy]|gap|space-[xy])-/, "");

    return (name.startsWith("text-") ? texts : gaps).has(value);
}

test("every Component takes its text sizes and spaces from the shared ones", () => {
    const wrong: string[] = [];
    const used = new Set<string>();

    for (const [file, source] of Object.entries(sources)) {
        const component = file.split("/")[2] ?? "";
        for (const name of sizesIn(source)) {
            if (isShared(name)) continue;
            used.add(`${component} ${name}`);
            if (!own[component]?.includes(name))
                wrong.push(`${component}: ${name}`);
        }
    }

    expect(wrong).toEqual([]);
    // An exception that nothing uses is out of date.
    expect(
        Object.entries(own)
            .flatMap(([component, names]) =>
                names.map((name) => `${component} ${name}`),
            )
            .filter((name) => !used.has(name)),
    ).toEqual([]);
});

test("it finds a size that is not shared, and no other", () => {
    expect(
        sizesIn('"text-[13px] gap-5 text-sm/5 text-danger gap-x-2"').filter(
            (name) => !isShared(name),
        ),
    ).toEqual(["text-[13px]", "gap-5"]);
});
