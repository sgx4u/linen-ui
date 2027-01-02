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
import * as entry0 from "../button-group.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../../button/react/button.js";
import { ButtonGroup, type ButtonGroupPropsType } from "../button-group.js";
import { buttonDefinition } from "../../../button/core/button-definition.js";
import {
    buttonGroupClassName,
    buttonGroupDefinition,
} from "../../core/button-group-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(
        missingPartComponents(buttonGroupDefinition, Object.keys(entry)),
    ).toEqual([]);
});

test("a group joins button borders in a row or a column, and can be named", () => {
    const row = renderWithoutSlots(
        createElement(
            ButtonGroup,
            { label: "Actions" },
            createElement(Button, { label: "Day" }),
            createElement(Button, { label: "Week" }),
        ),
    );

    expect(row).toBe(
        renderWithoutSlots(
            createElement(
                "div",
                {
                    role: "group",
                    "aria-label": "Actions",
                    className: buttonGroupClassName("row"),
                },
                createElement(Button, { label: "Day" }),
                createElement(Button, { label: "Week" }),
            ),
        ),
    );
    expect(buttonGroupClassName("row")).toContain("rounded-s-md");
    expect(buttonGroupClassName("column")).toContain("rounded-t-md");
    expect(buttonGroupClassName("column")).toContain("-mt-px");

    const unnamed = renderWithoutSlots(createElement(ButtonGroup, null));

    expect(unnamed).toBe(
        renderWithoutSlots(
            createElement("div", {
                role: "group",
                className: buttonGroupClassName("row"),
            }),
        ),
    );

    const named = renderWithoutSlots(
        createElement(ButtonGroup, {
            orientation: "column",
            "aria-label": "Range",
        }),
    );

    expect(named).toBe(
        renderWithoutSlots(
            createElement("div", {
                role: "group",
                "aria-label": "Range",
                className: buttonGroupClassName("column"),
            }),
        ),
    );

    createElement(ButtonGroup, {
        // @ts-expect-error "grid" is not an orientation
        orientation: "grid",
    });
});

test("a ButtonGroup Node that holds two Button Nodes matches the hand-written JSX", () => {
    const catalog: PageCatalogType = {
        components: {
            ButtonGroup: pageComponent(buttonGroupDefinition),
            Button: pageComponent(buttonDefinition),
        },
        children: { ButtonGroup: ["Button"], Button: [] },
    };

    const registry: PageRegistryType = {
        ButtonGroup(props) {
            return createElement(ButtonGroup, props as ButtonGroupPropsType);
        },
        Button(props) {
            return createElement(Button, props as ButtonPropsType);
        },
    };

    const page = createPageDocument({
        type: "ButtonGroup",
        props: { label: "Range", orientation: "row" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Button",
                props: { label: "Day" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Button",
                props: { label: "Week" },
                id: "n3",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);

    const rendered = renderWithoutSlots(
        renderPage({ document: added.document, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                ButtonGroup,
                { label: "Range", orientation: "row" },
                createElement(
                    "div",
                    { "data-ui-node": "n2", style: { display: "contents" } },
                    createElement(Button, { label: "Day" }),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n3", style: { display: "contents" } },
                    createElement(Button, { label: "Week" }),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);
});
