/**
 * Checks the class groups against Tailwind CSS itself: every class it lists and
 * every older name it takes, with the CSS properties it writes.
 */

import { __unstable__loadDesignSystem as loadDesignSystem } from "tailwindcss";
// @ts-expect-error -- Vite reads the text; this package has no Vite types.
import stylesheet from "tailwindcss/index.css?raw";
import { expect, test } from "vitest";
import { groupOfClass, replacedGroups } from "../class-groups.js";

/** The CSS properties of each class, without the variables of Tailwind CSS. */
async function propertiesOfClasses(): Promise<Map<string, string[]>> {
    const system = await loadDesignSystem(stylesheet as string);
    // The older names, such as `break-words`, are in no list of its own.
    const names = [
        ...new Set([
            ...system.getClassList().map(([name]) => name),
            ...system.utilities.keys("static"),
        ]),
    ];

    return new Map(
        system.candidatesToCss(names).map((css, index) => {
            const [rule = ""] = (css ?? "").split("@property");
            const found = [...rule.matchAll(/^\s+([\w-]+):/gm)].map(
                ([, property]) => property as string,
            );
            const real = found.filter((name) => !name.startsWith("--"));

            return [
                names[index] as string,
                [...new Set(real.length > 0 ? real : found)].sort(),
            ];
        }),
    );
}

const classes = await propertiesOfClasses();

/** The group of a class as Tailwind CSS lists it, with its minus sign. */
const groupOf = (name: string): string | undefined =>
    groupOfClass(name.replace(/^-/, "").replace(/\/.*/, ""));

test("every class of Tailwind CSS has a group", () => {
    expect(classes.size).toBeGreaterThan(20_000);
    expect([...classes.keys()].filter((name) => !groupOf(name))).toEqual([]);
});

test("the classes of a group set a property they share", () => {
    const shared = new Map<string, string[]>();
    for (const [name, properties] of classes) {
        const group = groupOf(name) as string;
        const before = shared.get(group) ?? properties;
        shared.set(
            group,
            before.filter((property) => properties.includes(property)),
        );
    }
    const apart = [...shared].filter(([, properties]) => properties.length < 1);

    // `initial` only clears the variable of these two.
    expect(apart.map(([group]) => group).sort()).toEqual(["duration", "ease"]);
});

/** The properties several groups set on purpose, each a part of the value. */
const composed =
    /^(filter|(-webkit-)?backdrop-filter|transform|translate|scale|box-shadow|font-variant-numeric|touch-action|contain|border-spacing|mask-image|mask-composite|margin|scrollbar-color|--tw-)/;

test("two classes that set the same properties are in one group", () => {
    const groups = new Map<string, Set<string>>();
    for (const [name, properties] of classes) {
        const key = properties.join(" ");
        if (composed.test(key) || name.startsWith("divide")) continue;
        const known = groups.get(key) ?? new Set();
        groups.set(key, known.add(groupOf(name) as string));
    }
    const split = [...groups]
        .filter(([, names]) => names.size > 1)
        .map(([key, names]) => [key, [...names].sort().join(" ")]);

    // The color of a placeholder is on another element.
    expect(split).toEqual([["color", "placeholder text-color"]]);
});

test("a group replaces only groups that a class can have", () => {
    // Tailwind CSS lists no size in brackets, which has a group of its own.
    const known = new Set([...classes.keys(), "text-[17px]"].map(groupOf));

    for (const group of known) {
        const others = replacedGroups(group as string);
        expect(others).toContain(group);
        expect(others.filter((other) => !known.has(other))).toEqual([]);
    }
});
