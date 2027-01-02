import { createElement, Fragment, Suspense } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import type { PartBindingsType } from "@linen-ui/core";
import { isAnchorChild, Part } from "../part.js";

const bindings: PartBindingsType = {
    attributes: {},
    listeners: {},
    stop: () => undefined,
};

test("asChild puts the Part's attributes on the child, with or without any", () => {
    const child = createElement("a", { href: "/docs" }, "Docs");

    expect(
        renderToStaticMarkup(
            createElement(Part, {
                element: "button",
                bindings,
                className: "part",
                asChild: true,
                attributes: { "data-state": "open" },
                children: child,
            }),
        ),
    ).toBe('<a href="/docs" class="part" data-state="open">Docs</a>');

    expect(
        renderToStaticMarkup(
            createElement(Part, {
                element: "button",
                bindings,
                className: "part",
                asChild: true,
                children: child,
            }),
        ),
    ).toBe('<a href="/docs" class="part">Docs</a>');
});

test("isAnchorChild tells a link from every other child", () => {
    const Route = (_props: {
        href?: string | undefined;
        to?: string | undefined;
    }): null => null;

    expect(isAnchorChild(createElement("a", null, "Docs"))).toBe(true);
    expect(isAnchorChild(createElement(Route, { to: "/docs" }))).toBe(true);
    expect(isAnchorChild(createElement(Route, { href: "/docs" }))).toBe(true);

    expect(isAnchorChild(createElement(Route))).toBe(false);
    expect(
        isAnchorChild(createElement(Route, { href: undefined, to: undefined })),
    ).toBe(false);
    expect(isAnchorChild(createElement("button", null, "Save"))).toBe(false);
    expect(isAnchorChild(createElement(Fragment, null, "Save"))).toBe(false);
    expect(isAnchorChild("Save")).toBe(false);
});

test("a drawn child gets no type, and attributes win over the bindings and ariaLabel", () => {
    expect(
        renderToStaticMarkup(
            createElement(Part, {
                element: "button",
                bindings: { ...bindings, attributes: { role: "button" } },
                className: "part",
                asChild: true,
                type: "submit",
                ariaLabel: "Save",
                attributes: { role: "tab", "aria-label": "Send" },
                children: createElement("span", null, "Go"),
            }),
        ),
    ).toBe('<span class="part" role="tab" aria-label="Send">Go</span>');
});

test("an attribute that is undefined leaves the one of the bindings", () => {
    /** The markup of a Part that draws its own element, or a span as its child. */
    const drawn = (asChild: boolean): string =>
        renderToStaticMarkup(
            createElement(Part, {
                element: "div",
                bindings: {
                    ...bindings,
                    attributes: { role: "button", tabindex: "0" },
                },
                className: "part",
                asChild,
                ariaLabel: "Save",
                attributes: {
                    role: undefined,
                    tabIndex: undefined,
                    "aria-label": undefined,
                },
                children: createElement("span", null, "Go"),
            }),
        );

    expect(drawn(true)).toBe('<span class="part" tabindex="0" role="button" aria-label="Save">Go</span>');
    expect(drawn(false)).toBe('<div class="part" tabindex="0" role="button" aria-label="Save"><span>Go</span></div>');
});

test.each([Fragment, Suspense])(
    "a child of asChild that draws no element stays inside the Part, %#",
    (type) => {
        const element = createElement(Part, {
            element: "button",
            bindings,
            className: "part",
            asChild: true,
            children: createElement(type, null, "Go"),
        });

        expect(renderToStaticMarkup(element)).toMatch(
            /^<button class="part">.*Go.*<\/button>$/,
        );
    },
);

test("a drawn child keeps its own attributes where the Part has none", () => {
    const child = createElement(
        "button",
        {
            type: "submit",
            disabled: true,
            tabIndex: 3,
            role: "tab",
            "aria-disabled": "true",
            "aria-label": "Send",
        },
        "Go",
    );

    expect(
        renderToStaticMarkup(
            createElement(Part, {
                element: "button",
                bindings,
                className: "part",
                asChild: true,
                children: child,
            }),
        ),
    ).toBe('<button type="submit" disabled="" tabindex="3" role="tab" aria-disabled="true" aria-label="Send" class="part">Go</button>');
});

test("a disabled Part and its tabindex are drawn as React writes them", () => {
    const element = createElement(Part, {
        element: "button",
        bindings: { ...bindings, attributes: { disabled: "", tabindex: "-1" } },
        className: "part",
        children: "Go",
    });

    expect(renderToStaticMarkup(element)).toBe('<button class="part" disabled="" tabindex="-1">Go</button>');
});

test("a type among the attributes is drawn, and one given as type wins", () => {
    /** The markup of an `input` Part with a `type` among its attributes. */
    const drawn = (own: { readonly type?: string }): string =>
        renderToStaticMarkup(
            createElement(Part, {
                element: "input",
                bindings,
                className: "part",
                attributes: { type: "checkbox" },
                ...own,
            }),
        );

    expect(drawn({})).toBe('<input class="part" type="checkbox"/>');
    expect(drawn({ type: "radio" })).toBe('<input class="part" type="radio"/>');
});
