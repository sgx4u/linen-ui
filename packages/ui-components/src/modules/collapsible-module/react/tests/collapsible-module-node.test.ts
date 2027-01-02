import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { CollapsibleModule } from "../collapsible-module.js";

test("triggerProps and contentProps reach their Parts", () => {
    const html = renderWithoutSlots(
        createElement(CollapsibleModule, {
            title: "Shipping",
            triggerProps: { id: "title", hideArrow: true },
            contentProps: { id: "words" },
            children: "Two days.",
        }),
    );

    expect(html).toContain('id="title"');
    expect(html).not.toContain("<svg");
    expect(html).toContain('<div id="words"');
});
