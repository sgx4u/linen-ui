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
import * as entry0 from "../list.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { ListItem, type ListItemPropsType } from "../list-item.js";
import { List, type ListPropsType } from "../list.js";
import { listItemDefinition } from "../../core/list-item-definition.js";
import { listClassName, listDefinition } from "../../core/list-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

const catalog: PageCatalogType = {
    components: {
        List: pageComponent(listDefinition),
        ListItem: pageComponent(listItemDefinition),
    },
    children: { List: ["ListItem"], ListItem: [] },
};

const registry: PageRegistryType = {
    List(props) {
        return createElement(List, props as ListPropsType);
    },
    ListItem(props) {
        return createElement(ListItem, props as ListItemPropsType);
    },
};

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(listDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("a List renders ul or ol by its Prop, with the marker of its kind", () => {
    expect(renderWithoutSlots(createElement(List, null, "Items"))).toBe(
        `<ul class="${listClassName("ul")}">Items</ul>`,
    );

    expect(renderWithoutSlots(createElement(List, { as: "ol" }, "Items"))).toBe(
        `<ol class="${listClassName("ol")}">Items</ol>`,
    );

    expect(listClassName("ul")).toContain("list-disc");
    expect(listClassName("ol")).toContain("list-decimal");

    createElement(List, {
        // @ts-expect-error "dl" is not a kind a List can be
        as: "dl",
    });
});

test("a List has no `type`, because its classes draw the marker", () => {
    createElement(List, {
        as: "ol",
        // @ts-expect-error a class such as `list-[lower-alpha]` gives letters
        type: "a",
    });
});

test("a List Node that holds ListItem Nodes matches the hand-written JSX", () => {
    const page = createPageDocument({
        type: "List",
        props: { as: "ol" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "ListItem",
                props: { text: "First" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "ListItem",
                props: { text: "Second" },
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
                List,
                { as: "ol" },
                createElement(
                    "div",
                    { "data-ui-node": "n2", style: { display: "contents" } },
                    createElement(ListItem, null, "First"),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n3", style: { display: "contents" } },
                    createElement(ListItem, null, "Second"),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);

    const wrongKind = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: page.root, props: { as: "dl" } }],
        catalog,
    });

    expect(wrongKind.result.ok).toBe(false);
});

test("a List takes a class and every Prop of its element", () => {
    expect(
        renderWithoutSlots(
            createElement(
                List,
                { as: "ol", start: 3, id: "steps", className: "ps-2" },
                createElement(ListItem, { text: "Eggs" }),
            ),
        ),
    ).toMatch(/^<ol start="3" id="steps" class="[^"]* ps-2"><li /);
});
