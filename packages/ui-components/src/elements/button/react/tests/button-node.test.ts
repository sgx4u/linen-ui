import { createElement, Fragment, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Button } from "../button.js";
import { buttonClassName } from "../../core/button-definition.js";

/** The server HTML of an element, with its class names as they are written. */
const render = (node: ReactElement): string =>
    renderToStaticMarkup(node).replaceAll("&amp;", "&");

test("the server render has the classes and Press attributes", () => {
    const html = render(
        createElement(Button, {
            variant: "outline",
            size: "lg",
            children: "Save",
        }),
    );

    expect(html).toBe(
        `<button class="${buttonClassName({ variant: "outline", size: "lg" })}" data-slot="button" type="button">Save</button>`,
    );

    const disabled = render(
        createElement(Button, { disabled: true, label: "Save" }),
    );

    expect(disabled).toContain('aria-disabled="true"');
    expect(disabled).toContain("disabled");
    expect(disabled).toContain(">Save</button>");
    expect(disabled).toContain(
        buttonClassName({ variant: "primary", size: "md" }),
    );
});

test("asChild on the server keeps Press attributes on the child", () => {
    const linked = render(
        createElement(
            Button,
            { asChild: true, variant: "ghost", size: "sm" },
            createElement("span", { className: "ready" }, "Save"),
        ),
    );

    expect(linked).toContain('role="button"');
    expect(linked).toContain('tabindex="0"');
    expect(linked).toContain(
        `class="${buttonClassName({ variant: "ghost", size: "sm" })} ready"`,
    );
    expect(linked).not.toContain("<button");

    const anchor = render(
        createElement(
            Button,
            { asChild: true },
            createElement("a", { href: "/save" }, "Save"),
        ),
    );
    expect(anchor).toContain('href="/save"');
    expect(anchor).not.toContain("role=");

    const plain = render(
        createElement(Button, { asChild: true, label: "Save" }, "Save"),
    );
    expect(plain.startsWith("<button")).toBe(true);

    const blankClass = render(
        createElement(
            Button,
            { asChild: true },
            createElement("a", { href: "/save", className: "" }, "Save"),
        ),
    );

    expect(blankClass).toContain(
        `class="${buttonClassName({ variant: "primary", size: "md" })}"`,
    );

    const grouped = render(
        createElement(
            Button,
            { asChild: true },
            createElement(Fragment, null, "Save"),
        ),
    );
    expect(grouped).toBe(render(createElement(Button, null, "Save")));

    const stopped = render(
        createElement(
            Button,
            { asChild: true, disabled: true },
            createElement("a", { href: "/save" }, "Save"),
        ),
    );
    expect(stopped).toContain('aria-disabled="true"');
    expect(stopped).toContain('tabindex="-1"');
});

test("children win over label, and aria-label names a Button without words", () => {
    const html = render(
        createElement(
            Button,
            { label: "Save", size: "icon", "aria-label": "Delete" },
            createElement("svg"),
        ),
    );

    expect(html).toContain('aria-label="Delete"');
    expect(html).toContain("<svg></svg></button>");
    expect(html).not.toContain("Save");
});

test("the classes and the attributes of the caller reach the button, and the classes win", () => {
    const html = render(
        createElement(Button, {
            label: "Save",
            id: "save",
            "aria-controls": "form",
            className: "rounded-none",
        }),
    );

    expect(html).toContain('id="save"');
    expect(html).toContain('aria-controls="form"');
    expect(html).toMatch(/class="[^"]*rounded-none"/);
    expect(html).not.toContain("rounded-md");
});

test("focusableWhenDisabled keeps a disabled Button in the Tab order", () => {
    const html = (focusableWhenDisabled: boolean) =>
        render(
            createElement(Button, {
                label: "Next",
                disabled: true,
                focusableWhenDisabled,
            }),
        );

    // The browser skips a button that is `disabled` itself.
    expect(html(false)).toContain(' disabled=""');
    expect(html(true)).not.toContain(' disabled=""');
    expect(html(true)).toContain('aria-disabled="true"');
});

test("the type is not passed to the child of asChild", () => {
    const html = render(
        createElement(
            Button,
            { asChild: true, type: "submit" },
            createElement("a", { href: "/save" }, "Save"),
        ),
    );

    expect(html).not.toContain("type=");
});
