import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { Badge } from "../badge.js";
import { badgeClassName } from "../../core/badge-definition.js";
import { visuallyHiddenClassName } from "../../../visually-hidden/core/visually-hidden-definition.js";

test("the server render has the classes of its variant", () => {
    /** A `span` with the classes of this variant, as React writes it. */
    const spanOf = (variant: "danger" | "primary", words: string) =>
        renderWithoutSlots(
            createElement(
                "span",
                {
                    className: badgeClassName({
                        variant,
                        size: "md",
                        radius: "full",
                    }),
                },
                words,
            ),
        );

    expect(
        renderWithoutSlots(
            createElement(Badge, { variant: "danger" }, "Failed"),
        ),
    ).toBe(spanOf("danger", "Failed"));
    expect(renderWithoutSlots(createElement(Badge, { label: "New" }))).toBe(
        spanOf("primary", "New"),
    );

    createElement(Badge, {
        // @ts-expect-error "loud" is not a Badge variant
        variant: "loud",
        children: "New",
    });
});

test("the children win over the label, which is used when they are null", () => {
    /** The markup of a Badge labelled "New" with these children. */
    const html = (children: string | null) =>
        renderWithoutSlots(createElement(Badge, { label: "New" }, children));

    expect(html("Paid")).toContain(">Paid</span>");
    expect(html(null)).toContain(">New</span>");
});

test("a dot shows no words, and a screen reader still gets them", () => {
    const html = renderWithoutSlots(
        createElement(Badge, {
            size: "status",
            variant: "success",
            label: "Online",
        }),
    );

    expect(html).toContain(
        `<span class="${visuallyHiddenClassName()}">Online</span>`,
    );
});
