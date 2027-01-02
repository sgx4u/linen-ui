import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
} from "linen-ui";
import type { PageCatalogType } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../text.js";
import { renderPage } from "linen-ui/react";
import type { PageRegistryType } from "linen-ui/react";
import { Container } from "../../../container/react/container.js";
import type { ContainerPropsType } from "../../../container/react/container.js";
import {
    containerClassName,
    containerDefinition,
} from "../../../container/core/container-definition.js";
import {
    labelClassName,
    labelDefinition,
} from "../../../label/core/label-definition.js";
import {
    textClassName,
    type TextVariantType,
    textDefinition,
} from "../../core/text-definition.js";
import { Label } from "../../../label/react/label.js";
import type { LabelPropsType } from "../../../label/react/label.js";
import { Text } from "../text.js";
import type { TextPropsType } from "../text.js";

/** The classes of a Text as server HTML writes them. */
const textClasses = (variant: TextVariantType): string =>
    textClassName({ variant, color: "default" }).replaceAll("&", "&amp;");

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0, Container, Label };

const definitions = [containerDefinition, textDefinition, labelDefinition];

const catalog: PageCatalogType = {
    components: Object.fromEntries(
        definitions.map((definition) => [
            definition.name,
            pageComponent(definition),
        ]),
    ),
    children: {
        Container: ["Container", "Text", "Label"],
        Text: [],
        Label: [],
    },
};

const registry: PageRegistryType = {
    Container(props) {
        return createElement(Container, props as ContainerPropsType);
    },
    Text(props) {
        return createElement(Text, props as TextPropsType);
    },
    Label(props) {
        return createElement(Label, props as LabelPropsType);
    },
};

test("every Part of each Definition has a component", () => {
    definitions.forEach((definition) => {
        expect(missingPartComponents(definition, Object.keys(entry))).toEqual(
            [],
        );
    });
});

test("Text renders the element it is given, with the classes of its variant", () => {
    expect(
        renderWithoutSlots(
            createElement(Text, { as: "h2", variant: "title" }, "Plans"),
        ),
    ).toBe(`<h2 class="${textClasses("title")}">Plans</h2>`);

    expect(renderWithoutSlots(createElement(Text, { text: "Hello" }))).toBe(
        `<p class="${textClasses("body")}">Hello</p>`,
    );

    // The children win over the text.
    expect(
        renderWithoutSlots(createElement(Text, { text: "Hello" }, "Plans")),
    ).toBe(`<p class="${textClasses("body")}">Plans</p>`);

    createElement(Text, {
        // @ts-expect-error "div" is not an element a Text can be
        as: "div",
        children: "Plans",
    });
});

test("a Label points at its field, and a Container wraps its children", () => {
    expect(
        renderWithoutSlots(createElement(Label, { htmlFor: "email" }, "Email")),
    ).toBe(
        `<label class="${labelClassName({ size: "md", color: "default" })}" for="email">Email</label>`,
    );

    expect(renderWithoutSlots(createElement(Label, { text: "Email" }))).toBe(
        `<label class="${labelClassName({ size: "md", color: "default" })}">Email</label>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Label, { text: "Email" }, createElement("input")),
        ),
    ).toBe(
        `<label class="${labelClassName({ size: "md", color: "default" })}">Email <input/></label>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Container, { size: "tablet" }, "Body"),
        ),
    ).toBe(`<div class="${containerClassName("tablet")}">Body</div>`);

    // With no size it is as wide as a desktop page.
    expect(renderWithoutSlots(createElement(Container, null, "Body"))).toBe('<div class="mx-auto w-full px-4 max-w-7xl">Body</div>');
});

test("a Container Node that holds Text Nodes matches the hand-written JSX", () => {
    const page = createPageDocument({
        type: "Container",
        props: { size: "laptop" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Text",
                props: { text: "Plans", as: "h1", variant: "display" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Text",
                props: { text: "Pick one." },
                id: "n3",
            },
            {
                op: "add",
                parent: page.root,
                index: 2,
                type: "Label",
                props: { text: "Seats" },
                id: "n4",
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
                Container,
                { size: "laptop" },
                createElement(
                    "div",
                    { "data-ui-node": "n2", style: { display: "contents" } },
                    createElement(
                        Text,
                        { as: "h1", variant: "display" },
                        "Plans",
                    ),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n3", style: { display: "contents" } },
                    createElement(Text, null, "Pick one."),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n4", style: { display: "contents" } },
                    createElement(Label, null, "Seats"),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);

    const wrongElement = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: "n3", props: { as: "div" } }],
        catalog,
    });

    expect(wrongElement.result.ok).toBe(false);
});

test("a page of Text Nodes that skips a heading level gets the warning", () => {
    /**
     * Adds one Text per element name to an empty page and returns the
     * Batch's warnings, or its reason when it is refused.
     */
    const levels = (elements: readonly string[]) => {
        const page = createPageDocument({ type: "Container", catalog });

        const { result } = applyBatch({
            document: page,
            batch: elements.map((as, index) => ({
                op: "add",
                parent: page.root,
                index,
                type: "Text",
                props: { text: "Words", as },
            })),
            catalog,
        });

        return result.ok ? result.warnings : result.reason;
    };

    expect(levels(["h1", "h3"])).toEqual(["heading level skips from 1 to 3"]);
    expect(levels(["h1", "p", "span", "h2"])).toEqual([]);

    expect(levels(["h1", "p", "h3"])).toEqual([
        "heading level skips from 1 to 3",
    ]);

    expect(levels(["h2"])).toEqual(["the first heading is level 2"]);
});
