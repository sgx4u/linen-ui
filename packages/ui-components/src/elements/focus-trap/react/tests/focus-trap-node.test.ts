import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { FocusTrap } from "../focus-trap.js";

test("the server render is the element and its children", () => {
    expect(
        renderWithoutSlots(
            createElement(
                FocusTrap,
                { active: false },
                createElement("button", { type: "button" }, "A"),
            ),
        ),
    ).toBe('<div><button type="button">A</button></div>');

    expect(renderWithoutSlots(createElement(FocusTrap, null, "Inside"))).toBe("<div>Inside</div>");
});
