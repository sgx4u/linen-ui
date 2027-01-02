import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import {
    BreadcrumbItem,
    Breadcrumb,
    BreadcrumbSeparator,
} from "../breadcrumb.js";

test("the Parts compose by hand, with a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            Breadcrumb,
            { id: "trail", className: "gap-1" },
            createElement(
                BreadcrumbItem,
                { className: "a" },
                createElement(BreadcrumbSeparator, { className: "b" }, ">"),
                "Docs",
            ),
        ),
    );

    expect(html).toMatch(
        /^<nav aria-label="Breadcrumb" id="trail"><ol class="[^"]* gap-1">/,
    );
    expect(html).toContain('<li class="flex gap-2 a">');
    expect(html).toContain('<span aria-hidden="true" class="b">&gt;</span>Docs');
});
