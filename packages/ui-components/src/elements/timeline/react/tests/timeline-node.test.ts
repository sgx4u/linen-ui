import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { timelineClassName } from "../../core/timeline-definition.js";
import { Timeline } from "../timeline.js";

test("the Timeline is an ordered list around its children", () => {
    expect(
        renderWithoutSlots(
            createElement(Timeline, null, createElement("li", null, "One")),
        )
            .replaceAll("&amp;", "&")
            .replaceAll("&gt;", ">"),
    ).toBe(
        `<ol class="${timelineClassName({ orientation: "vertical", size: "md" })}" data-orientation="vertical" role="list"><li>One</li></ol>`,
    );
});

test("the list takes native props, and the classes of the caller win", () => {
    const html = renderWithoutSlots(
        createElement(Timeline, { id: "log", className: "gap-9" }),
    );

    expect(html).toContain('id="log"');
    expect(html).toMatch(/class="[^"]*gap-9"/);
    expect(html).not.toContain("gap-6");
});

test("a reverse Timeline keeps the order of its steps", () => {
    const html = renderWithoutSlots(
        createElement(
            Timeline,
            { orientation: "vertical-reverse" },
            createElement("li", null, "One"),
            createElement("li", null, "Two"),
        ),
    );

    expect(html).toContain("<li>One</li><li>Two</li>");
    expect(html).not.toContain(" reversed=");
});
