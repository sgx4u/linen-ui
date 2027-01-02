import { expect, test } from "vitest";
import {
    buttonClassName,
    buttonDefinition,
    type ButtonVariantType,
} from "../button-definition.js";
import fixture from "./button.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(buttonDefinition.schema).toEqual(fixture.schema);
});

const colors = [
    "primary",
    "secondary",
    "success",
    "warn",
    "danger",
    "muted",
] as const;

/** The classes of a Button of the size `md`. */
const classesOf = (variant: ButtonVariantType): string[] =>
    buttonClassName({ variant, size: "md" }).split(" ");

test.each(colors)(
    "%s fills the box, and its ghost, light and outline show less of it",
    (color) => {
        const wash = `bg-${color}-accent`;
        const words =
            color === "muted" ? "text-foreground" : `text-${color}-foreground`;

        expect(classesOf(color)).toEqual(
            expect.arrayContaining([`bg-${color}`, words]),
        );
        expect(classesOf(`${color}-ghost`)).toEqual(
            expect.arrayContaining(["bg-transparent", `hover:${wash}`]),
        );
        expect(classesOf(`${color}-light`)).toContain(wash);
        expect(classesOf(`${color}-outline`)).toEqual(
            expect.arrayContaining([
                "border",
                `border-${color}`,
                "bg-transparent",
                `hover:bg-${color}`,
            ]),
        );
        for (const kind of ["ghost", "light"] as const)
            expect(classesOf(`${color}-${kind}`)).not.toContain("border");
    },
);

test("the words of a filled gray Button are dark, and a quiet one is gray", () => {
    for (const variant of ["muted", "muted-light"] as const)
        expect(classesOf(variant)).toContain("text-foreground");
    for (const variant of ["muted-ghost", "muted-outline"] as const)
        expect(classesOf(variant)).toContain("text-muted-foreground");
});

test("a neutral Button has no color of its own", () => {
    for (const variant of ["outline", "ghost"] as const) {
        expect(classesOf(variant)).toEqual(
            expect.arrayContaining(["bg-transparent", "hover:bg-muted-accent"]),
        );
    }
    expect(classesOf("outline")).toContain("border");
    expect(classesOf("ghost")).not.toContain("border");
});

test("a plain Button has no box, and keeps its focus ring and its disabled look", () => {
    const classes = classesOf("plain");

    expect(classes).toEqual(
        expect.arrayContaining([
            "px-0",
            "focus-visible:outline-2",
            "aria-disabled:opacity-50",
        ]),
    );
    expect(classes).not.toContain("inline-flex");
    expect(classes.filter((name) => name.startsWith("bg-"))).toEqual([]);
});

test.each(["link", "wrapper"] as const)(
    "a Button of the size %s has room around its words only with a background",
    (size) => {
        const classes = (variant: "primary" | "link" | "plain") =>
            buttonClassName({ variant, size }).split(" ");

        expect(classes("primary")).toEqual(
            expect.arrayContaining(["px-1.5", "py-0.5"]),
        );
        for (const variant of ["link", "plain"] as const) {
            expect(classes(variant)).toContain("p-0");
            expect(classes(variant)).not.toContain("py-0.5");
        }
    },
);

test.each([
    { size: "md", icon: "size-4" },
    { size: "icon-xs", icon: "size-3.5" },
    { size: "icon", icon: "size-5" },
    { size: "icon-xl", icon: "size-7" },
] as const)(
    "an icon in a Button of the size $size is $icon, unless it has a size",
    ({ size, icon }) => {
        expect(
            buttonClassName({ variant: "primary", size }).split(" "),
        ).toContain(`[&_svg:not([class*=size-])]:${icon}`);
    },
);
