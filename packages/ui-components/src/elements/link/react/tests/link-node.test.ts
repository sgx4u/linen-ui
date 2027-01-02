import { createElement, type ReactElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../link.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../../button/react/button.js";
import { Link, type LinkPropsType } from "../link.js";
import { buttonDefinition } from "../../../button/core/button-definition.js";
import {
    linkClassName,
    linkDefinition,
    type LinkVariantType,
} from "../../core/link-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

/** The classes of a Link as server HTML writes them. */
const htmlClassName = (variant: LinkVariantType): string =>
    linkClassName({
        variant,
        mark: "underline",
        markSide: "bottom",
        button: "none",
        size: "md",
    })
        .replaceAll("&", "&amp;")
        .replaceAll(">", "&gt;");

const plain = htmlClassName("plain");

const catalog: PageCatalogType = {
    components: {
        Button: pageComponent(buttonDefinition),
        Link: pageComponent(linkDefinition),
    },
    children: { Button: ["Link"], Link: ["Button"] },
};

const registry: PageRegistryType = {
    Button(props) {
        return createElement(Button, props as ButtonPropsType);
    },
    Link(props) {
        return createElement(Link, props as LinkPropsType);
    },
};

/** A router's link: it takes `to` and draws an `a` under `/app`. */
function RouterLink(props: {
    readonly to: string;
    readonly children?: string;
}): ReactElement {
    const { to, ...rest } = props;

    return createElement("a", { ...rest, href: `/app${to}` });
}

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(linkDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("the server render draws a plain, an active and a new-tab Link", () => {
    expect(
        renderWithoutSlots(createElement(Link, { href: "/docs" }, "Docs")),
    ).toBe(`<a class="${plain}" href="/docs">Docs</a>`);

    expect(
        renderWithoutSlots(
            createElement(Link, {
                href: "/docs",
                label: "Docs",
                active: true,
                variant: "inline",
            }),
        ),
    ).toBe(
        `<a class="${htmlClassName("inline")}" href="/docs" aria-current="page">Docs</a>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Link, { href: "/docs", target: "_blank" }, "Docs"),
        ),
    ).toBe(
        `<a class="${plain}" href="/docs" target="_blank" rel="noopener noreferrer">Docs</a>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Link, { href: "/", "aria-label": "Home" }),
        ),
    ).toBe(`<a class="${plain}" aria-label="Home" href="/"></a>`);
});

test("a disabled Link has no href, the link role and aria-disabled", () => {
    expect(
        renderWithoutSlots(
            createElement(
                Link,
                {
                    href: "/docs",
                    disabled: true,
                    target: "_blank",
                    active: true,
                },
                "Docs",
            ),
        ),
    ).toBe(
        `<a class="${plain}" tabindex="-1" role="link" aria-disabled="true" aria-current="page">Docs</a>`,
    );
});

test("asChild makes the child the link, and a disabled Link draws its own", () => {
    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { asChild: true, active: true },
                createElement(RouterLink, { to: "/docs" }, "Docs"),
            ),
        ),
    ).toBe(`<a class="${plain}" aria-current="page" href="/app/docs">Docs</a>`);

    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { asChild: true, href: "/docs" },
                createElement("a", null, "Docs"),
            ),
        ),
    ).toBe(`<a class="${plain}" href="/docs">Docs</a>`);

    const disabled = `<a class="${plain}" tabindex="-1" role="link" aria-disabled="true">Docs</a>`;

    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { asChild: true, disabled: true },
                createElement(RouterLink, { to: "/docs" }, "Docs"),
            ),
        ),
    ).toBe(disabled);

    expect(
        renderWithoutSlots(
            createElement(Link, { asChild: true, disabled: true }, "Docs"),
        ),
    ).toBe(disabled);

    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { asChild: true, disabled: true },
                createElement("a", { href: "/", "aria-label": "Home" }, "⌂"),
            ),
        ),
    ).toBe(
        `<a class="${plain}" tabindex="-1" role="link" aria-disabled="true" aria-label="Home">⌂</a>`,
    );
});

test("a Link needs an href unless asChild brings one", () => {
    // @ts-expect-error a Link with no href goes nowhere
    createElement(Link, { label: "Docs" });

    createElement(Link, {
        href: "/docs",
        // @ts-expect-error "primary" is not a Link variant
        variant: "primary",
    });
});

test("a Link Node renders the same markup as the JSX, and needs its label", () => {
    const page = createPageDocument({
        type: "Link",
        props: { label: "Docs", href: "/docs", active: true, target: "_blank" },
        catalog,
    });

    expect(
        renderWithoutSlots(renderPage({ document: page, registry }).element),
    ).toBe(
        renderWithoutSlots(
            createElement(
                "div",
                { "data-ui-node": page.root, style: { display: "contents" } },
                createElement(
                    Link,
                    { href: "/docs", active: true, target: "_blank" },
                    "Docs",
                ),
            ),
        ),
    );

    const unnamed = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { label: "" } }],
        catalog,
    });

    expect(unnamed.result.ok).toBe(false);
    expect(unnamed.document).toEqual(page);

    expect(() =>
        createPageDocument({
            type: "Link",
            props: { href: "/docs" },
            catalog,
        }),
    ).toThrow();
});

test("a Link that holds one element draws its own `a` around it", () => {
    const mark = createElement("b", null, "Docs");

    expect(
        renderWithoutSlots(createElement(Link, { href: "/docs" }, mark)),
    ).toMatch(/^<a [^>]*href="\/docs"[^>]*><b>Docs<\/b><\/a>$/);
    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { asChild: true, disabled: true },
                createElement("a", { href: "/docs" }, mark),
            ),
        ),
    ).toMatch(/^<a (?![^>]*href)[^>]*><b>Docs<\/b><\/a>$/);
});

test("a Link drawn as a Button is still a link", () => {
    const html = renderWithoutSlots(
        createElement(Link, {
            href: "/buy",
            label: "Buy",
            button: "primary",
            size: "lg",
        }),
    );

    expect(html).toMatch(
        /^<a class="[^"]*bg-primary[^"]*" href="\/buy">Buy<\/a>$/,
    );
});

test("a new-tab Link keeps the rel the app gives", () => {
    expect(
        renderWithoutSlots(
            createElement(
                Link,
                { href: "/docs", target: "_blank", rel: "noopener" },
                "Docs",
            ),
        ),
    ).toBe(
        `<a class="${plain}" href="/docs" target="_blank" rel="noopener">Docs</a>`,
    );
});
