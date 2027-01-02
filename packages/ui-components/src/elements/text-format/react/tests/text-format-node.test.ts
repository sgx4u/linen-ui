import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { TextFormat } from "../text-format.js";

test("a format is its own element, bold when none is given", () => {
    expect(renderWithoutSlots(createElement(TextFormat, { text: "Now" }))).toBe('<b class="font-bold">Now</b>');
    expect(
        renderWithoutSlots(
            createElement(TextFormat, { as: "delete", text: "Now" }, "Then"),
        ),
    ).toBe('<del class="line-through">Then</del>');
});
