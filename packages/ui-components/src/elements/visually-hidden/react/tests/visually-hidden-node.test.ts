import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../visually-hidden.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import {
    VisuallyHidden,
    type VisuallyHiddenPropsType,
} from "../visually-hidden.js";
import {
    visuallyHiddenClassName,
    visuallyHiddenDefinition,
} from "../../core/visually-hidden-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

const catalog: PageCatalogType = {
    components: {
        VisuallyHidden: pageComponent(visuallyHiddenDefinition),
    },
    children: { VisuallyHidden: [] },
};

const registry: PageRegistryType = {
    VisuallyHidden(props) {
        return createElement(VisuallyHidden, props as VisuallyHiddenPropsType);
    },
};

test("every Part of the Definition has a component", () => {
    expect(
        missingPartComponents(visuallyHiddenDefinition, Object.keys(entry)),
    ).toEqual([]);
});

test("a VisuallyHidden is hidden until something inside it has focus", () => {
    expect(
        renderWithoutSlots(createElement(VisuallyHidden, null, "Menu")),
    ).toBe(`<span class="sr-only focus-within:not-sr-only">Menu</span>`);

    expect(
        renderWithoutSlots(createElement(VisuallyHidden, { text: "Skip" })),
    ).toBe(`<span class="${visuallyHiddenClassName()}">Skip</span>`);

    expect(
        renderWithoutSlots(
            createElement(VisuallyHidden, { text: "Skip" }, "the menu"),
        ),
    ).toBe(`<span class="${visuallyHiddenClassName()}">Skip the menu</span>`);
});

test("a VisuallyHidden Node matches the hand-written JSX", () => {
    const page = createPageDocument({
        type: "VisuallyHidden",
        props: { text: "Skip to content" },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(VisuallyHidden, null, "Skip to content"),
        ),
    );

    expect(rendered).toBe(written);

    const wrong = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { focusable: true } }],
        catalog,
    });

    expect(wrong.result.ok).toBe(false);
});
