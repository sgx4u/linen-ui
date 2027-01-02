import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { ArrowLeft, ChevronDown, type LucideIcon } from "lucide-react";
import { expect, test } from "vitest";
import * as entry0 from "../icon.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { Icon, type IconPropsType } from "../icon.js";
import {
    iconClassName,
    iconDefinition,
    iconProps,
} from "../../core/icon-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

const drawing = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

/** The markup of one Lucide icon, as an Icon is meant to draw it. */
function lucide(icon: LucideIcon, props: Record<string, unknown>): string {
    return renderWithoutSlots(createElement(icon, props));
}

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(iconDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("an Icon with no label is hidden from a screen reader", () => {
    expect(
        renderWithoutSlots(createElement(Icon, { name: "chevron-down" })),
    ).toBe(
        lucide(ChevronDown, {
            className: iconClassName("md"),
            "aria-hidden": true,
        }),
    );

    expect(
        renderWithoutSlots(
            createElement(Icon, { name: "arrow-up", label: "" }),
        ),
    ).toContain('aria-hidden="true"');
});

test("an Icon with a label is an image with that name", () => {
    const html = renderWithoutSlots(
        createElement(Icon, { name: "arrow-left", label: "Back", size: "lg" }),
    );

    expect(html).toBe(
        lucide(ArrowLeft, {
            className: `${iconClassName("lg")} rtl:-scale-x-100`,
            role: "img",
            "aria-label": "Back",
        }),
    );
    expect(html).not.toContain("aria-hidden");
});

test("every name draws the Lucide icon of that name", () => {
    for (const name of iconProps.name.values) {
        expect(renderWithoutSlots(createElement(Icon, { name }))).toContain(
            `lucide-${name} `,
        );
    }
});

test("only a glyph that points left or right turns over in a right-to-left text", () => {
    expect(
        iconProps.name.values.filter((name) =>
            renderWithoutSlots(createElement(Icon, { name })).includes("rtl:-scale-x-100"),
        ),
    ).toEqual(iconProps.name.values.filter((name) => /left|right/.test(name)));
});

test("an Icon draws the shapes it is given, and nothing without them", () => {
    expect(
        renderWithoutSlots(
            createElement(
                Icon,
                { size: "xs" },
                createElement("circle", { cx: 12, cy: 12, r: 9 }),
            ),
        ),
    ).toBe(
        `<svg class="${iconClassName("xs")}" ${drawing} aria-hidden="true"><circle cx="12" cy="12" r="9"></circle></svg>`,
    );

    expect(renderWithoutSlots(createElement(Icon))).toBe(
        `<svg class="${iconClassName("md")}" ${drawing} aria-hidden="true"></svg>`,
    );

    expect(iconClassName("sm")).toBe("inline-block shrink-0 align-middle size-4");
});

test("an Icon Node matches the hand-written JSX", () => {
    const catalog: PageCatalogType = {
        components: { Icon: pageComponent(iconDefinition) },
        children: { Icon: [] },
    };

    const registry: PageRegistryType = {
        Icon(props) {
            return createElement(Icon, props as IconPropsType);
        },
    };

    const page = createPageDocument({
        type: "Icon",
        props: { name: "chevron-right", label: "Next", size: "sm" },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(Icon, {
                name: "chevron-right",
                label: "Next",
                size: "sm",
            }),
        ),
    );

    expect(rendered).toBe(written);
});

test("a shape that is left out by a condition leaves the glyph", () => {
    const glyph = renderWithoutSlots(createElement(Icon, { name: "arrow-up" }));

    expect(
        renderWithoutSlots(createElement(Icon, { name: "arrow-up" }, false)),
    ).toBe(glyph);
});

test("shapes win over a glyph", () => {
    const html = renderWithoutSlots(
        createElement(Icon, { name: "arrow-up" }, createElement("circle")),
    );

    expect(html).toContain("<circle");
    expect(html).not.toContain("lucide");
});

test("a glyph that points left does not turn over the shapes given with it", () => {
    const html = renderWithoutSlots(
        createElement(
            Icon,
            { name: "arrow-left" },
            createElement("path", { d: "M0 0h24" }),
        ),
    );

    expect(html).toContain('<path d="M0 0h24">');
    expect(html).not.toContain("rtl:-scale-x-100");
});
