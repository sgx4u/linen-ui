import { expect, test } from "vitest";
import {
    actionDialClassName,
    actionDialDefinition,
    actionDialItemClassName,
    actionDialPlusClassName,
    actionDialTriggerClassName,
} from "../action-dial-definition.js";
import fixture from "./action-dial.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(actionDialDefinition.schema).toEqual(fixture.schema);
});

test.each([
    ["up", "flex-col-reverse"],
    ["down", "flex-col"],
    ["left", "flex-row-reverse rtl:flex-row"],
    ["right", "flex-row rtl:flex-row-reverse"],
] as const)(
    "the actions that go %s are laid out with %s",
    (direction, name) => {
        expect(` ${actionDialClassName(direction)}`.endsWith(` ${name}`)).toBe(
            true,
        );
    },
);

test("the trigger is 48 pixels, and keeps the offset from the edges of its position", () => {
    const size = "*:min-h-12 *:min-w-12 *:px-3";
    const [start, end, top, bottom] = [
        "inset-s",
        "inset-e",
        "top",
        "bottom",
    ].map((edge) => `${edge}-(--action-dial-offset)`);

    expect(actionDialTriggerClassName("bottom-end")).toBe(
        `${size} ${end} ${bottom}`,
    );
    expect(actionDialTriggerClassName("bottom-start")).toBe(
        `${size} ${start} ${bottom}`,
    );
    expect(actionDialTriggerClassName("bottom-center")).toBe(
        `${size} ${bottom}`,
    );
    expect(actionDialTriggerClassName("top-end")).toBe(`${size} ${end} ${top}`);
    expect(actionDialTriggerClassName("top-start")).toBe(
        `${size} ${start} ${top}`,
    );
});

test("only an outline action gets the fill of the page", () => {
    expect(actionDialItemClassName("outline")).toBe("size-10 rounded-full px-0 shadow-md bg-background text-foreground");
    expect(actionDialItemClassName("danger")).toBe("size-10 rounded-full px-0 shadow-md");
});

test("the plus turns while the dial is open", () => {
    expect(actionDialPlusClassName(true).split(" ")).toContain("rotate-45");
    expect(actionDialPlusClassName(false).split(" ")).not.toContain("rotate-45");
});
