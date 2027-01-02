import { expect, test } from "vitest";
import { classNameOf } from "../index.js";

const classes = {
    base: "rounded-md border",
    variants: {
        variant: { solid: "bg-primary", plain: "" },
        size: { sm: "h-8 px-3", md: "h-10" },
    },
};

test("the base comes first, then the Variants in the order of the classes", () => {
    expect(classNameOf(classes, { size: "sm", variant: "solid" })).toBe("rounded-md border bg-primary h-8 px-3");
});

test("a value without classes adds nothing", () => {
    expect(classNameOf(classes, { variant: "plain", size: "md" })).toBe("rounded-md border h-10");
});

test("the classes may have only a base or only Variants", () => {
    expect(classNameOf({ base: "flex" })).toBe("flex");
    expect(
        classNameOf(
            { variants: classes.variants },
            {
                variant: "solid",
                size: "md",
            },
        ),
    ).toBe("bg-primary h-10");
});

test("the types ask for a known value of every Variant", () => {
    // @ts-expect-error: `size` is missing.
    void (() => classNameOf(classes, { variant: "solid" }));
    // @ts-expect-error: `xl` is not a size.
    void (() => classNameOf(classes, { variant: "solid", size: "xl" }));
    // @ts-expect-error: these classes have Variants, so they need values.
    void (() => classNameOf(classes));
    // @ts-expect-error: these have none, so they take no values.
    void (() => classNameOf({ base: "flex" }, { size: "sm" }));
});

/** The look of a link to the open page: a dot or a line at one of its sides. */
const activeLink = {
    base: "font-semibold",
    variants: {
        look: { plain: "px-1", dotted: "", line: "after:bg-primary" },
        side: { top: "", bottom: "", left: "" },
    },
    conditionals: [
        { when: { look: "line", side: ["top", "bottom"] }, apply: "w-6" },
        { when: { look: "line", side: "left" }, apply: "h-6" },
        { when: { look: ["line", "dotted"], side: "top" }, apply: "top-0" },
    ],
} as const;

test("a conditional adds its classes when every Variant it names matches", () => {
    /** The classes of one look at one side. */
    const of = (
        look: keyof typeof activeLink.variants.look,
        side: keyof typeof activeLink.variants.side,
    ): string => classNameOf(activeLink, { look, side });

    expect(of("line", "top")).toBe("font-semibold after:bg-primary w-6 top-0");
    expect(of("line", "bottom")).toBe("font-semibold after:bg-primary w-6");
    expect(of("line", "left")).toBe("font-semibold after:bg-primary h-6");
    expect(of("dotted", "top")).toBe("font-semibold top-0");
    expect(of("dotted", "left")).toBe("font-semibold");
    expect(of("plain", "top")).toBe("font-semibold px-1");
});

test("the base is left out for the values that skip it", () => {
    const skipping = {
        ...classes,
        conditionals: [{ when: { size: "sm" }, apply: "gap-1" }],
        skipBaseClasses: [{ variant: "plain", size: "sm" }, { size: ["md"] }],
    };

    expect(classNameOf(skipping, { variant: "plain", size: "sm" })).toBe("h-8 px-3 gap-1");
    expect(classNameOf(skipping, { variant: "solid", size: "md" })).toBe("bg-primary h-10");
    // Only one of the two values of the first rule.
    expect(classNameOf(skipping, { variant: "solid", size: "sm" })).toBe("rounded-md border bg-primary h-8 px-3 gap-1");
});

test("a later class replaces an earlier one: base, Variants, conditionals", () => {
    const clashing = {
        base: "rounded-md px-2",
        variants: { size: { sm: "px-3", md: "rounded-lg" } },
        conditionals: [{ when: { size: "sm" }, apply: "px-4" }],
    };

    expect(classNameOf(clashing, { size: "sm" })).toBe("rounded-md px-4");
    expect(classNameOf(clashing, { size: "md" })).toBe("px-2 rounded-lg");
});
