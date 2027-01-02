import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { ScrollArea } from "../scroll-area.js";

test("the area is a named region that takes focus, with no hint before it is measured", () => {
    const html = renderToStaticMarkup(
        createElement(
            ScrollArea,
            { label: "Log", orientation: "vertical", hints: true },
            "In",
        ),
    );
    expect(html).toContain('role="region" aria-label="Log" tabindex="0">In</div>');
    expect(html).toContain("overflow-y-auto");
    expect(html).not.toContain("<button");
});

test("the region takes native props, and the style of the caller wins", () => {
    const html = renderToStaticMarkup(
        createElement(ScrollArea, {
            label: "Log",
            height: 100,
            style: { maxHeight: 50 },
            className: "p-9",
            id: "log",
        }),
    );

    expect(html).toContain('id="log"');
    expect(html).toContain('style="max-height:50px"');
    expect(html).toMatch(/class="[^"]*p-9"/);
});
