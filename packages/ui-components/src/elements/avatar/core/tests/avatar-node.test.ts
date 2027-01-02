import { expect, test } from "vitest";
import {
    avatarDefinition,
    avatarClassName,
    avatarFallbackClassName,
    avatarInitials,
    avatarProps,
    avatarImageClassName,
} from "../avatar-definition.js";
import fixture from "./avatar.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(avatarDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(avatarClassName({ size: "sm", radius: "full" })).toBe("relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-medium text-muted-foreground h-8 w-8 text-xs rounded-full");
    expect(avatarClassName({ size: "md", radius: "full" })).toBe("relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-medium text-muted-foreground h-10 w-10 text-sm rounded-full");
    expect(avatarClassName({ size: "lg", radius: "full" })).toBe("relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-medium text-muted-foreground h-14 w-14 text-base rounded-full");
    expect(avatarImageClassName(true)).toBe("absolute inset-0 h-full w-full object-cover");
    expect(avatarImageClassName(false)).toBe("absolute inset-0 h-full w-full object-cover opacity-0");
});

/** The classes of a fallback that give it its color. */
const colorOf = (name: string, colors?: readonly string[]) =>
    avatarFallbackClassName({ name, colors }).match(
        /bg-[a-z]+$|bg-tone-\S+ text-tone-\S+$/,
    )?.[0];

test("a name always has the same color, and names share out every color", () => {
    const names = Array.from({ length: 200 }, (_, index) => `Name ${index}`);
    const found = new Set(names.map((name) => colorOf(name)));

    // These stay as they are: another color for a known name is a change.
    expect(colorOf("Ada Lovelace")).toBe("bg-tone-5-light text-tone-5-dark");
    expect(colorOf("Grace Hopper")).toBe("bg-tone-9-light text-tone-9-dark");
    expect([...found].sort()).toEqual([
        "bg-tone-1-light text-tone-1-dark",
        "bg-tone-10-light text-tone-10-dark",
        "bg-tone-2-light text-tone-2-dark",
        "bg-tone-3-light text-tone-3-dark",
        "bg-tone-4-light text-tone-4-dark",
        "bg-tone-5-light text-tone-5-dark",
        "bg-tone-7-light text-tone-7-dark",
        "bg-tone-8-light text-tone-8-dark",
        "bg-tone-9-light text-tone-9-dark",
    ]);
});

test("colors take the place of those of the theme, unless the list is empty", () => {
    const colors = ["bg-primary", "bg-secondary"];

    expect(
        new Set([..."abcdefgh"].map((name) => colorOf(name, colors))),
    ).toEqual(new Set(colors));
    expect(colorOf("Ada", [])).toBe(colorOf("Ada"));
});

test.each([
    ["Ada Lovelace", "AL"],
    ["Mary Jane Watson", "MW"],
    ["Anne-Marie Smith", "AS"],
    ["ada", "AD"],
    ["CN", "CN"],
    ["  A  ", "A"],
    ['(Ada) "grace"', "AG"],
    ["(Ada)", "AD"],
    ["Ada -", "A"],
    ["j.doe", "JD"],
    ["j_doe", "JD"],
    ["D'Angelo", "DA"],
    ["O'Brien", "OB"],
    ["J.R.", "JR"],
    ["?", "?"],
    ["+3", "+3"],
    ["", ""],
    ["\u200FAli \u200EBen", "AB"],
    ["\u{1F9D1}\u200D\u{1F4BB} dev", "\u{1F9D1}\u200D\u{1F4BB}D"],
])("the initials of %j are %j", (name, initials) => {
    expect(avatarInitials(name)).toBe(initials);
});

test("each size is a square with its own text, and each radius rounds the corners", () => {
    const { size, radius } = avatarProps;
    /** The classes after those every Avatar has. */
    const own = (input: Parameters<typeof avatarClassName>[0]) =>
        avatarClassName(input).split(" ").slice(-4);

    expect(
        size.values.map((value) => own({ size: value, radius: "full" })),
    ).toEqual([
        ["h-6", "w-6", "text-xxs", "rounded-full"],
        ["h-8", "w-8", "text-xs", "rounded-full"],
        ["h-10", "w-10", "text-sm", "rounded-full"],
        ["h-14", "w-14", "text-base", "rounded-full"],
        ["h-16", "w-16", "text-xl", "rounded-full"],
    ]);
    expect(
        radius.values.map((value) => own({ size: "md", radius: value }).at(-1)),
    ).toEqual(radius.values.map((value) => `rounded-${value}`));
});
