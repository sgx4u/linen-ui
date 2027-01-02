import { expect, test } from "vitest";

/** The source of every Component, without its tests. */
const sources = import.meta.glob(
    [
        "../elements/*/{core,react}/*.{ts,tsx}",
        "../modules/*/{core,react}/*.{ts,tsx}",
    ],
    { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

/** The corners any Component may use, as written after `rounded-`. */
const shared = new Set([
    // One thing, a box that holds others, a round thing and a window edge.
    "md",
    "xl",
    "full",
    "none",
    // A part near the edge of a rounded box.
    "[inherit]",
    "[calc(var(--radius-md)/2)]",
    "[calc(var(--radius-xl)-5px)]",
]);

/** What a `radius` Prop offers beyond them. */
const radiusProp = ["2xl", "3xl", "4xl", "lg", "sm"];

/** The others, each in the one Component that has them on purpose. */
const own: Readonly<Record<string, readonly string[]>> = {
    // The ends of a group of closed sections, by variables.
    accordion: ["(--accordion-bottom)", "(--accordion-top)"],
    avatar: radiusProp,
    // Its shapes.
    background: ["[0_100%_0_100%]"],
    badge: radiusProp,
    // The box around it can set it.
    button: ["(--button-corner,var(--radius-md))"],
    card: radiusProp,
    // The squares in the legend are 10 pixels wide.
    chart: ["xs"],
    // By its size.
    checkbox: ["lg", "sm"],
    // One that comes out of a Section has its corners.
    dialog: ["(--section-corner)"],
    message: radiusProp,
    // An arrow in a corner of the field: 6px, less its border.
    "number-input": ["[5px]"],
    // A Tab in the filled list: 12px, less 4px of padding.
    tabs: ["lg"],
    // Code inside a sentence.
    typeset: ["sm"],
};

/** The corners in some code, without the side they are on. */
function cornersIn(code: string): string[] {
    const withoutComments = code
        .replaceAll(/\/\*[\s\S]*?\*\//g, "")
        .replaceAll(/^\s*\/\/.*$/gm, "");
    const classes = withoutComments.matchAll(
        /\brounded(?:-(?:[trblse]|[se][se]|[tb][lr]))?(?:-(\[[^\]\s]+\]|\((?:[^()\s]|\([^()\s]*\))+\)|[a-z\d]+))?(?![\w-])/g,
    );

    // With no value it is 4 pixels.
    return [...classes].map(([, corner]) => corner ?? "with no value");
}

test("it reads every way a corner is written", () => {
    expect(
        cornersIn(`
            /* rounded-sm */
            // rounded-lg
            "rounded hover:rounded-t-xl max-sm:rounded-ee-[3px] before:rounded-md!"
            "rounded-(--a,var(--b)) not-[.rounded-full]:p-1 surrounded"
        `),
    ).toEqual(["with no value", "xl", "[3px]", "md", "(--a,var(--b))", "full"]);
});

// The rules are in the manual of the Components, in its chapter on corners.
test("a Component uses the shared corners, and its own only where it is listed", () => {
    expect(Object.keys(sources).length).toBeGreaterThan(200);

    const found: Record<string, string[]> = {};
    for (const [path, code] of Object.entries(sources)) {
        const component = path.split("/")[2] as string;
        const others = cornersIn(code).filter((corner) => !shared.has(corner));
        if (others.length === 0) continue;

        found[component] = [
            ...new Set([...(found[component] ?? []), ...others]),
        ].sort();
    }

    expect(found).toEqual(own);
});
