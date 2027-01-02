import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { BreadcrumbModule } from "../breadcrumb-module.js";
import { Link } from "../../../../elements/link/react/link.js";

test("each child is a list item, with a hidden slash between two", () => {
    const html = renderWithoutSlots(
        createElement(
            BreadcrumbModule,
            null,
            createElement(Link, { href: "/", label: "Home" }),
            createElement(Link, {
                href: "/tents",
                label: "Tents",
                active: true,
            }),
        ),
    );

    expect(html).toMatch(/^<nav aria-label="Breadcrumb"><ol /);
    expect(html.match(/<li/g)).toHaveLength(2);
    expect(html.match(/<span aria-hidden="true">\/<\/span>/g)).toHaveLength(1);
    expect(html).toContain('aria-current="page"');
});

test("a crumb left out by a condition gets no item", () => {
    const html = renderWithoutSlots(
        createElement(BreadcrumbModule, null, null, false, "Docs"),
    );
    expect(html.match(/<li/g)).toHaveLength(1);
    expect(html).not.toContain("/</span>");
});

test("items come before the children, as Links or the current page", () => {
    const html = renderWithoutSlots(
        createElement(
            BreadcrumbModule,
            {
                items: [
                    { label: "Home", href: "/" },
                    { label: "Tents", current: true },
                ],
                separator: ">",
                itemProps: { title: "crumb" },
                separatorProps: { id: "mark" },
            },
            "Last",
        ),
    );

    expect(html).toMatch(
        /href="\/"[^>]*>Home<\/a>.*<span aria-current="page"[^>]*>Tents<\/span>.*Last/,
    );
    expect(html).not.toMatch(/<a[^>]*aria-current/);
    expect(html.match(/<li title="crumb"/g)).toHaveLength(3);
    expect(html.match(/id="mark">&gt;</g)).toHaveLength(2);
});

test("the linkProps go to each Link, and the current page is as bold as one", () => {
    const html = renderWithoutSlots(
        createElement(BreadcrumbModule, {
            items: [
                { label: "Home", href: "/" },
                { label: "Tents", current: true },
            ],
            linkProps: { className: "of-link" },
        }),
    );

    expect(html).toMatch(/<a [^>]*of-link/);
    expect(html).toContain('<span aria-current="page" class="font-semibold">Tents</span>');
});
