import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { CardModule, type CardModulePropsType } from "../card-module.js";
import {
    Badge,
    type BadgePropsType,
} from "../../../../elements/badge/react/badge.js";
import { badgeDefinition } from "../../../../elements/badge/core/badge-definition.js";
import {
    Card,
    CardContent,
    CardDescription,
    CardTitle,
} from "../../../../elements/card/react/card.js";
import {
    cardClassName,
    cardDefinition,
    cardPartClassName,
} from "../../../../elements/card/core/card-definition.js";

test("the module renders the same markup as the Parts", () => {
    const composed = renderWithoutSlots(
        createElement(
            Card,
            null,
            createElement(CardTitle, null, "Pro"),
            createElement(CardDescription, null, "For small teams."),
            createElement(CardContent, null, "Ten seats"),
        ),
    );

    expect(
        renderWithoutSlots(
            createElement(CardModule, {
                title: "Pro",
                description: "For small teams.",
                children: "Ten seats",
            }),
        ),
    ).toBe(composed);

    // A count of 0 is something to show, so it is drawn.
    expect(renderWithoutSlots(createElement(CardModule, null, 0))).toBe(
        `<div class="${cardClassName({ variant: "raised", size: "md", radius: "xl" })}"><div class="${cardPartClassName("content")}">0</div></div>`,
    );

    expect(renderWithoutSlots(createElement(CardModule))).toBe(
        `<div class="${cardClassName({ variant: "raised", size: "md", radius: "xl" })}"></div>`,
    );
});

test("a Part with nothing in its value is left out", () => {
    expect(
        renderWithoutSlots(
            createElement(CardModule, {
                title: "",
                description: false,
                footer: [],
                children: null,
            }),
        ),
    ).toBe(renderWithoutSlots(createElement(CardModule)));
});

test("a Card Node renders through Card, with its children in the content", () => {
    const registry: PageRegistryType = {
        Card(props) {
            return createElement(CardModule, props as CardModulePropsType);
        },
        Badge(props) {
            return createElement(Badge, props as BadgePropsType);
        },
    };

    const catalog: PageCatalogType = {
        components: {
            Card: pageComponent(cardDefinition),
            Badge: pageComponent(badgeDefinition),
        },
        children: { Card: ["Badge", "Card"], Badge: [] },
    };

    const page = createPageDocument({
        type: "Card",
        props: { title: "Pro", variant: "outline" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Badge",
                props: { label: "Popular" },
                id: "n2",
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
                Card,
                { variant: "outline" },
                createElement(CardTitle, null, "Pro"),
                createElement(
                    CardContent,
                    null,
                    createElement(
                        "div",
                        {
                            "data-ui-node": "n2",
                            style: { display: "contents" },
                        },
                        createElement(Badge, null, "Popular"),
                    ),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);
});

test("the Props of each Part reach it", () => {
    const html = renderWithoutSlots(
        createElement(CardModule, {
            title: "Pro",
            description: "Teams",
            children: "Ten seats",
            footer: "Choose",
            titleProps: { id: "name" },
            descriptionProps: { id: "who" },
            contentProps: { id: "what" },
            footerProps: { id: "do" },
        }),
    );

    for (const id of ["name", "who", "what", "do"])
        expect(html).toContain(`id="${id}"`);
});
