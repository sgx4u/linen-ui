import { expect, test } from "vitest";
import {
    textFormatDefinition,
    textFormatElement,
    textFormatClassName,
} from "../text-format-definition.js";
import fixture from "./text-format.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(textFormatDefinition.schema).toEqual(fixture.schema);
});

test.each([
    ["bold", "b"],
    ["italic", "i"],
    ["underline", "u"],
    ["strikethrough", "s"],
    ["strong", "strong"],
    ["mark", "mark"],
    ["small", "small"],
    ["subscript", "sub"],
    ["superscript", "sup"],
    ["delete", "del"],
    ["insert", "ins"],
    ["emphasis", "em"],
] as const)("the %s format is a %s element", (format, element) => {
    expect(textFormatElement(format)).toBe(element);
});

test("the class-name helpers return the classes", () => {
    expect(textFormatClassName("italic")).toBe("italic");
    expect(textFormatClassName("underline")).toBe("underline");
    expect(textFormatClassName("insert")).toBe("underline");
    expect(textFormatClassName("emphasis")).toBe("italic");
    expect(textFormatClassName("bold")).toBe("font-bold");
    expect(textFormatClassName("strikethrough")).toBe("line-through");
    expect(textFormatClassName("strong")).toBe("font-semibold");
    expect(textFormatClassName("mark")).toBe("rounded-md bg-tone-6-light px-0.5 text-foreground");
    expect(textFormatClassName("small")).toBe("text-[0.875em]");
    expect(textFormatClassName("subscript")).toBe("static align-sub text-[0.75em]");
    expect(textFormatClassName("superscript")).toBe("static align-super text-[0.75em]");
    expect(textFormatClassName("delete")).toBe("line-through");
});
