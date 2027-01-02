import { expect, test } from "vitest";
import { cn } from "../index.js";

test("texts, lists and objects join in order, and anything else adds nothing", () => {
    expect(
        cn("a b", ["c", [["d"]]], { e: true, f: 0, g: "yes" }, 0, 1, true),
    ).toBe("a b c d e g");
    expect(cn(false, null, undefined, "", [], {})).toBe("");
    expect(cn()).toBe("");
    expect(cn("  a \n b\t", " c ")).toBe("a b c");
});

test.each([
    // One property.
    ["px-4 px-8", "px-8"],
    ["block flex", "flex"],
    ["static sticky", "sticky"],
    ["-mt-2 mt-4", "mt-4"],
    ["w-1/2 w-[calc(100%-1rem)] w-(--width)", "w-(--width)"],
    ["rounded rounded-card", "rounded-card"],
    ["max-w-wide z-overlay max-w-sm z-10", "max-w-sm z-10"],
    ["duration-fast duration-300", "duration-300"],
    ["duration-100 duration-slow", "duration-slow"],
    ["ease-in ease-appear", "ease-appear"],
    ["shadow-md shadow-primary shadow-soft", "shadow-primary shadow-soft"],
    ["max-w-sm p-4 max-w-laptop p-custom-md", "max-w-laptop p-custom-md"],
    // A whole replaces its parts, and a part leaves the whole.
    ["px-4 pt-1 p-2", "p-2"],
    ["p-2 px-4", "p-2 px-4"],
    ["w-4 h-4 size-6", "size-6"],
    ["rounded-tl-md rounded-t-lg", "rounded-t-lg"],
    ["border-x-2 border-x-danger border", "border-x-danger border"],
    ["border-t-danger border-2 border-primary", "border-2 border-primary"],
    ["top-1 start-1 inset-0", "inset-0"],
    ["inset-s-1 start-2", "start-2"],
    ["scale-x-50 scale-100", "scale-100"],
    ["mask-l-from-10% mask-x-from-20%", "mask-x-from-20%"],
    ["translate-x-1 translate-none", "translate-none"],
    ["translate-none translate-x-1", "translate-none translate-x-1"],
    ["leading-6 text-sm", "text-sm"],
    ["text-sm leading-6", "text-sm leading-6"],
    // Only a size with a line height takes an earlier one away.
    ["text-lg leading-6 text-[17px]", "leading-6 text-[17px]"],
    [
        "text-lg leading-6 text-(length:--size)",
        "leading-6 text-(length:--size)",
    ],
    ["leading-none text-xxs", null],
    ["leading-6 text-10xl", null],
    ["text-[17px] leading-6 text-lg", "text-lg"],
    ["leading-6 text-[17px]/6", "text-[17px]/6"],
    ["text-sm/6 text-xxs", "text-xxs"],
    ["leading-6 text-4xl", "text-4xl"],
    ["grow basis-4 flex-1", "flex-1"],
    // An older name of Tailwind CSS is in the group of the newer one.
    ["bg-gradient-to-r from-primary bg-white", null],
    ["bg-white bg-gradient-to-r", null],
    ["bg-none bg-linear-to-r bg-gradient-to-b", "bg-gradient-to-b"],
    ["bg-gradient-to-b bg-linear-to-r", "bg-linear-to-r"],
    ["underline decoration-clone decoration-primary", null],
    ["decoration-primary decoration-slice", null],
    ["decoration-clone box-decoration-slice", "box-decoration-slice"],
    ["flex-shrink-0 shrink", "shrink"],
    ["shrink flex-shrink-0 flex-shrink", "flex-shrink"],
    ["flex-grow-0 grow", "grow"],
    ["grow-[2] flex-grow flex-grow-[3]", "flex-grow-[3]"],
    ["flex-grow-0 flex-shrink-0 flex-1", "flex-1"],
    ["text-ellipsis overflow-ellipsis", "overflow-ellipsis"],
    [
        "overflow-hidden overflow-ellipsis text-clip",
        "overflow-hidden text-clip",
    ],
    // Where a word breaks, and whether a long one may break at all.
    ["break-keep break-words", null],
    ["break-words break-all", null],
    ["wrap-anywhere break-words", "break-words"],
    ["break-words wrap-normal", "wrap-normal"],
    ["break-all break-keep", "break-keep"],
    ["break-words break-all break-normal", "break-normal"],
    ["break-normal break-words", null],
    // Each takes the other away.
    ["tabular-nums ordinal normal-nums", "normal-nums"],
    ["normal-nums tabular-nums ordinal", "tabular-nums ordinal"],
    ["touch-pan-x touch-none", "touch-none"],
    // One start, several groups.
    ["text-sm text-primary text-center text-wrap", null],
    [
        "text-xxs text-primary text-sm/6 text-muted-foreground",
        "text-sm/6 text-muted-foreground",
    ],
    [
        "text-[14px] text-[#fff] text-[larger] text-(--ink)",
        "text-[larger] text-(--ink)",
    ],
    ["text-(length:--size) text-(color:--ink)", null],
    ["border border-dashed border-primary border-collapse", null],
    ["border-[3px] border-[red] border-[thin]", "border-[red] border-[thin]"],
    ["flex flex-col flex-wrap flex-1", null],
    ["font-bold font-sans", null],
    ["font-bold font-[500] font-(--weight)", "font-(--weight)"],
    [
        "font-sans font-[Inter] font-(family-name:--face)",
        "font-(family-name:--face)",
    ],
    ["shadow-md shadow-primary", null],
    ["shadow-md shadow-(--shadow)", "shadow-(--shadow)"],
    [
        "shadow-md shadow-[inset_0_1px_red] shadow-[red]",
        "shadow-[inset_0_1px_red] shadow-[red]",
    ],
    ["stroke-2 stroke-primary stroke-none", "stroke-2 stroke-none"],
    // A background.
    [
        "bg-primary bg-cover bg-center bg-no-repeat bg-fixed bg-linear-to-r",
        null,
    ],
    ["bg-primary/50 bg-muted", "bg-muted"],
    ["bg-none bg-[url(/a:b.png)] bg-radial", "bg-radial"],
    ["bg-[image:--x] bg-(image:--x)", "bg-(image:--x)"],
    ["bg-center bg-[50%_50%] bg-[center_top]", "bg-[center_top]"],
    ["bg-cover bg-[length:4px]", "bg-[length:4px]"],
    ["mask-none mask-[url(/a.png)]", "mask-[url(/a.png)]"],
    // Any property in brackets.
    ["[color:red] [color:blue] [top:1px]", "[color:blue] [top:1px]"],
])("cn(%j)", (given, expected) => {
    expect(cn(given)).toBe(expected ?? given);
});

test("classes clash only under the same variants and the same !", () => {
    const apart = "p-1 hover:p-1 md:hover:p-1 p-1!";
    expect(cn(apart)).toBe(apart);
    expect(cn("hover:md:p-1 md:hover:p-2")).toBe("md:hover:p-2");
    expect(cn("!p-1 p-2!")).toBe("p-2!");

    // What stands before a pseudo-element or a selector changes its meaning.
    const placed = "before:hover:p-1 hover:before:p-1";
    expect(cn(placed)).toBe(placed);
    const selectors = "[&_a]:hover:p-1 hover:[&_a]:p-1";
    expect(cn(selectors)).toBe(selectors);

    // The colons and brackets inside a variant are part of it.
    expect(
        cn("[&:has(>[data-a:b]>img)]:p-1 [&:has(>[data-a:b]>img)]:p-2"),
    ).toBe("[&:has(>[data-a:b]>img)]:p-2");
    expect(cn("group-hover/menu:p-1 group-hover/item:p-2")).toBe("group-hover/menu:p-1 group-hover/item:p-2");
});

test("a class that Tailwind CSS does not have is kept, repeated or not", () => {
    const own = "card card group/item p-foo flex-center order-list table-wide list -x";
    expect(cn(own, "p-1 flex-1 order-1 list-disc")).toBe(
        `${own} p-1 flex-1 order-1 list-disc`,
    );
});

test("the results stay right after many different calls", () => {
    for (let index = 0; index < 1001; index += 1) {
        const size = String(index);
        expect(cn("p-1", `p-${size}`)).toBe(`p-${size}`);
    }
    expect(cn("p-1", "p-0")).toBe("p-0");
});
