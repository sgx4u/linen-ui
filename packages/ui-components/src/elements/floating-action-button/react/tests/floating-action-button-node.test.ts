import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { FloatingActionButton } from "../floating-action-button.js";

test("a Button is drawn in its place, with the Button's own props", () => {
    const html = renderWithoutSlots(
        createElement(FloatingActionButton, { label: "Write", disabled: true }),
    );
    expect(html).toMatch(
        /^<div class="fixed [^"]*inset-e-6 bottom-6"><button /,
    );
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain(">Write</button>");
    expect(
        renderWithoutSlots(
            createElement(
                FloatingActionButton,
                { "aria-label": "Write", position: "top-start" },
                "+",
            ),
        ),
    ).toMatch(/inset-s-6 top-6.*aria-label="Write"/);
});

test("the rootProps go to the fixed div, and the className to the Button", () => {
    const html = renderWithoutSlots(
        createElement(FloatingActionButton, {
            label: "Write",
            className: "of-button",
            rootProps: { id: "place", className: "bottom-20" },
        }),
    );

    expect(html).toMatch(
        /^<div id="place" class="fixed [^"]*bottom-20"><button /,
    );
    expect(html).not.toContain("bottom-6");
    expect(html).toMatch(/<button [^>]*of-button/);
});
