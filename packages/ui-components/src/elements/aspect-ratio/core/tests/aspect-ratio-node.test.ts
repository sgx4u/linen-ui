import { expect, test } from "vitest";
import {
    aspectRatioClassName,
    aspectRatioDefinition,
} from "../aspect-ratio-definition.js";
import fixture from "./aspect-ratio.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(aspectRatioDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(aspectRatioClassName("square")).toBe("w-full overflow-hidden [&_[data-slot=image-frame]]:size-full [&_a:focus-visible]:-outline-offset-2 [&_a:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:block [&_a:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:size-full [&_img]:size-full [:where(&_img)]:object-cover aspect-square");
});

test.each([
    ["square", "aspect-square"],
    ["video", "aspect-video"],
    ["wide", "aspect-21/9"],
    ["portrait", "aspect-3/4"],
] as const)("the %s ratio is drawn with %s", (ratio, name) => {
    expect(aspectRatioClassName(ratio).split(" ").at(-1)).toBe(name);
});
