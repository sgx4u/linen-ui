import { expect, test } from "vitest";
import {
    textColorClassName,
    textDefinition,
    textClassName,
} from "../text-definition.js";
import fixture from "./text.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(textDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(textClassName({ variant: "display", color: "default" })).toBe("wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap text-4xl font-bold laptop:text-5xl");
    expect(textClassName({ variant: "title", color: "default" })).toBe("wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap text-xl font-bold laptop:text-2xl");
    expect(textClassName({ variant: "subtitle", color: "default" })).toBe("wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap text-lg leading-6 font-semibold");
    expect(textClassName({ variant: "body", color: "default" })).toBe("wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap text-base");
    expect(textClassName({ variant: "small", color: "default" })).toBe("wrap-anywhere in-[td,th]:wrap-break-word [pre&]:whitespace-pre-wrap text-sm text-muted-foreground");
});

test("a color takes the place of the one of the Variant", () => {
    const classes = textClassName({ variant: "small", color: "danger" }).split(" ");

    expect(classes).toContain("text-danger-dark");
    expect(classes).not.toContain("text-muted-foreground");
    expect(textColorClassName("danger")).toBe("text-danger-dark");
    expect(textColorClassName("default")).toBe("");
});
