import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { StickyBox } from "../sticky-box.js";

test("a box that is not watched is one element", () => {
    expect(renderWithoutSlots(createElement(StickyBox, null, "In"))).toBe('<div class="sticky z-10 max-w-full top-0">In</div>');
});

test("the mark is before a box at the top and after one at the bottom", () => {
    const onStuckChange = () => undefined;
    expect(
        renderWithoutSlots(createElement(StickyBox, { onStuckChange }, "In")),
    ).toBe('<div aria-hidden="true" class="-mb-px h-px"></div><div class="sticky z-10 max-w-full top-0">In</div>');
    expect(
        renderWithoutSlots(
            createElement(StickyBox, { edge: "bottom", onStuckChange }, "In"),
        ),
    ).toBe('<div class="sticky z-10 max-w-full bottom-0">In</div><div aria-hidden="true" class="-mt-px h-px"></div>');
});
