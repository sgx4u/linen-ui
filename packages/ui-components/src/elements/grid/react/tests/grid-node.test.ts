import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { Grid } from "../grid.js";

test("the defaults are three columns on a wide page", () => {
    expect(renderWithoutSlots(createElement(Grid, null, "In"))).toBe('<div class="grid grid-cols-1 mobile:grid-cols-2 laptop:grid-cols-3 gap-4">In</div>');
    expect(
        renderWithoutSlots(createElement(Grid, { columns: "1", gap: "lg" })),
    ).toBe('<div class="grid grid-cols-1 gap-6"></div>');
});
