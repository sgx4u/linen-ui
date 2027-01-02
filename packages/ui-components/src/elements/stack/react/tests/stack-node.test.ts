import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { stackClassName } from "../../core/stack-definition.js";
import { Stack } from "../stack.js";

test("the defaults are a column, and each choice changes its class", () => {
    expect(renderWithoutSlots(createElement(Stack, null, "In"))).toBe(
        `<div class="${stackClassName({ direction: "column", gap: "md", align: "stretch", justify: "start" })}">In</div>`,
    );
    expect(
        renderWithoutSlots(
            createElement(Stack, {
                direction: "row",
                gap: "xl",
                align: "end",
                justify: "between",
            }),
        ),
    ).toContain("flex max-w-full flex-row flex-wrap gap-8 items-end justify-between");
});
