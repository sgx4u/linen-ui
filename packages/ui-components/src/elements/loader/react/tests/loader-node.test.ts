import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Loader } from "../loader.js";

test("the mark is a status with words that are not shown", () => {
    const html = renderToStaticMarkup(createElement(Loader));

    expect(html).toContain('role="status"');
    expect(html).toContain("Loading");
    expect(
        renderToStaticMarkup(createElement(Loader, { label: "Saving" })),
    ).toContain("Saving");
});

test("spokes and dots start one after the other, and stand still on request", () => {
    const spokes = renderToStaticMarkup(
        createElement(Loader, { variant: "spokes" }),
    );
    const dots = renderToStaticMarkup(
        createElement(Loader, { variant: "dots" }),
    );

    expect(spokes.match(/<line/g)).toHaveLength(8);
    expect(new Set(spokes.match(/animation-delay:[^"]+/g)).size).toBe(8);
    expect(dots.match(/<line/g)).toHaveLength(3);
    expect(new Set(dots.match(/animation-delay:[^"]+/g)).size).toBe(3);
    for (const html of [spokes, dots]) {
        expect(html).toContain("motion-reduce:");
        expect(html).toContain(">Loading</span>");
    }
});
