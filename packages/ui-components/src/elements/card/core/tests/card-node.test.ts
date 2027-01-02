import { expect, test } from "vitest";
import {
    cardDefinition,
    cardClassName,
    cardPartClassName,
} from "../card-definition.js";
import fixture from "./card.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(cardDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(cardClassName({ variant: "raised", size: "md", radius: "lg" })).toBe("flex max-w-full flex-col gap-3 border bg-card wrap-break-word text-foreground shadow-md p-6 rounded-lg");
    expect(
        cardClassName({ variant: "outline", size: "md", radius: "lg" }),
    ).toBe("flex max-w-full flex-col gap-3 border bg-card wrap-break-word text-foreground p-6 rounded-lg");
    expect(cardPartClassName("title")).toBe("text-lg leading-6 font-semibold");
    expect(cardPartClassName("description")).toBe("text-sm text-muted-foreground [[data-slot=card]>[data-slot=card-title]+&]:-mt-3");
    expect(cardPartClassName("content")).toBe("flex flex-col gap-3");
    expect(cardPartClassName("footer")).toBe("flex flex-wrap items-center gap-2");
});

test("the size sets the space inside, and the radius the corners", () => {
    const classes = cardClassName({
        variant: "liquid",
        size: "xl",
        radius: "none",
    }).split(" ");

    expect(classes).toEqual(
        expect.arrayContaining(["p-10", "rounded-none", "bg-transparent"]),
    );
});

test("glass is frosted, and liquid is almost clear with a rim cut out of a gradient", () => {
    const [glass, liquid] = (["glass", "liquid"] as const).map((variant) =>
        cardClassName({ variant, size: "md", radius: "lg" }).split(" "),
    );

    expect(glass).toContain("bg-glass");
    expect(glass).toContain("backdrop-blur-lg");
    expect(glass).not.toContain("after:mask-exclude");
    expect(liquid).toContain("after:mask-exclude");
    // Its glass is a layer of its own, so the Card has no filter.
    expect(liquid?.some((name) => name.includes("backdrop"))).toBe(false);
    expect(cardPartClassName("glass")).toContain("from-glass");
    // The Card has one fill: the solid one of the others is gone.
    expect([...(glass ?? []), ...(liquid ?? [])]).not.toContain("bg-card");
});

test.each(["lift", "press", "glow"] as const)(
    "%s moves at the speed and the curve of the theme",
    (variant) => {
        const classes = cardClassName({
            variant,
            size: "md",
            radius: "lg",
        }).split(" ");

        expect(classes).toEqual(
            expect.arrayContaining(["duration-slow", "ease-appear"]),
        );
    },
);
