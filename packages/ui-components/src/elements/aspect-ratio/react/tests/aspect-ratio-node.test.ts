import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { aspectRatioClassName } from "../../core/aspect-ratio-definition.js";
import { AspectRatio } from "../aspect-ratio.js";

test("the box takes the named ratio, and video when none is given", () => {
    expect(
        renderWithoutSlots(createElement(AspectRatio, { ratio: "wide" }, "In")),
    ).toBe(
        `<div class="${aspectRatioClassName("wide").replaceAll("&", "&amp;").replaceAll(">", "&gt;")}">In</div>`,
    );
    expect(renderWithoutSlots(createElement(AspectRatio))).toContain("aspect-video");
});
