import { expect, test } from "vitest";
import {
    badgeClassName,
    badgeDefinition,
    badgeProps,
} from "../badge-definition.js";
import type { BadgeSizeType, BadgeVariantType } from "../badge-definition.js";
import fixture from "./badge.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(badgeDefinition.schema).toEqual(fixture.schema);
});

/** The classes of a Badge, one each. */
const classesOf = (
    variant: BadgeVariantType,
    size: BadgeSizeType = "md",
): readonly string[] =>
    badgeClassName({ variant, size, radius: "full" }).split(" ");

test.each(["primary", "secondary", "success", "warn", "danger"] as const)(
    "%s fills the Badge, and its light and outline ones keep the color in the words",
    (color) => {
        expect(classesOf(color)).toEqual(
            expect.arrayContaining([`bg-${color}`, `text-${color}-foreground`]),
        );
        expect(classesOf(`${color}-light`)).toEqual(
            expect.arrayContaining([
                `bg-${color}-accent`,
                `text-${color}-dark`,
            ]),
        );
        expect(classesOf(`${color}-outline`)).toEqual(
            expect.arrayContaining([
                "border",
                `border-${color}`,
                "bg-transparent",
                `text-${color === "primary" ? color : `${color}-dark`}`,
            ]),
        );
    },
);

test("the muted ones have the muted words, and outline takes those of the page", () => {
    for (const variant of ["muted", "muted-light", "muted-outline"] as const) {
        expect(classesOf(variant)).toContain("text-muted-foreground");
    }
    expect(classesOf("outline")).toEqual(expect.arrayContaining(["border"]));
    expect(classesOf("outline").join(" ")).not.toMatch(/text-(?!center|xs)/);
});

test("every radius has its own class", () => {
    for (const radius of badgeProps.radius.values) {
        expect(
            badgeClassName({ variant: "primary", size: "md", radius }).split(" "),
        ).toContain(`rounded-${radius}`);
    }
});

test.each([
    ["warn-light", "border-current"],
    ["muted", "border-current"],
    ["outline", "border-muted-foreground"],
] as const)("a %s dot has an edge that shows", (variant, edge) => {
    expect(classesOf(variant, "status")).toEqual(
        expect.arrayContaining(["border", edge, "size-3"]),
    );
    expect(classesOf(variant)).not.toContain(edge);
});
