import { createElement } from "react";
import { expect, test } from "vitest";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { Separator } from "../separator.js";
import { separatorClassName } from "../../core/separator-definition.js";

test("a Separator has its role and orientation, and a decorative one has neither", () => {
    expect(renderWithoutSlots(createElement(Separator))).toBe(
        `<div class="${separatorClassName({ orientation: "horizontal", variant: "solid", size: "sm" })}" role="separator"></div>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Separator, { orientation: "vertical" }),
        ),
    ).toBe(
        `<div class="${separatorClassName({ orientation: "vertical", variant: "solid", size: "sm" })}" role="separator" aria-orientation="vertical"></div>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Separator, {
                orientation: "vertical",
                decorative: true,
            }),
        ),
    ).toBe(
        `<div class="${separatorClassName({ orientation: "vertical", variant: "solid", size: "sm" })}" role="none"></div>`,
    );
});
