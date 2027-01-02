import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { Indicators } from "../indicators.js";

test("the star is skipped, and a label is read in its place", () => {
    expect(renderWithoutSlots(createElement(Indicators))).toBe('<span class="text-danger-dark"><span aria-hidden="true">*</span></span>');
    expect(
        renderWithoutSlots(createElement(Indicators, { label: "Required" })),
    ).toContain(">Required</span>");
});
