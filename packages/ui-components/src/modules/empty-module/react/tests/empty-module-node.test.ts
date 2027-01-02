import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { expect, test } from "vitest";
import { EmptyModule } from "../empty-module.js";

test("the title, the description and the children are drawn in order", () => {
    const html = renderWithoutSlots(
        createElement(
            EmptyModule,
            { title: "No orders", description: "Yet." },
            createElement("button", null, "Add"),
        ),
    );

    expect(html).toMatch(
        /<svg.*No orders.*Yet\..*<button>Add<\/button><\/div>$/,
    );
});

test("without a description only the mark and the title are drawn", () => {
    const html = renderWithoutSlots(
        createElement(EmptyModule, { title: "None" }),
    );

    expect(html.match(/<p[ >]/g)).toHaveLength(1);
});

test.each([null, false])("an icon that is %s draws no box for one", (icon) => {
    expect(
        renderWithoutSlots(createElement(EmptyModule, { title: "None", icon })),
    ).not.toContain("aria-hidden");
});

test("the icon, the actions and the Props of each Part", () => {
    const html = renderWithoutSlots(
        createElement(EmptyModule, {
            title: "None",
            description: "Yet.",
            icon: "*",
            actions: "Add",
            id: "none",
            iconProps: { id: "mark" },
            titleProps: { id: "name" },
            descriptionProps: { id: "more" },
            actionsProps: { id: "next" },
        }),
    );

    expect(html).toMatch(/^<div id="none"/);
    expect(html).toMatch(
        /id="mark"[^>]*>\*<.*id="name".*id="more".*id="next"[^>]*>Add</,
    );
});
