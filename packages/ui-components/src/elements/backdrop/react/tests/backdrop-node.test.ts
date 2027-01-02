import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Backdrop } from "../backdrop.js";

test("a screen reader skips the dim, which is open unless told otherwise", () => {
    expect(renderToStaticMarkup(createElement(Backdrop))).toMatch(
        /^<div data-slot="backdrop" data-state="open" aria-hidden="true" class="[^"]+ bg-overlay"><\/div>$/,
    );
    expect(
        renderToStaticMarkup(
            createElement(Backdrop, { open: false, variant: "light" }),
        ),
    ).toMatch(/data-state="closed".+ bg-glass"/);
});
