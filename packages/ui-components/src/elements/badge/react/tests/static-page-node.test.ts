import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
    applyBatch,
    createPageDocument,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import {
    DialogModule,
    type DialogModulePropsType,
} from "../../../../modules/dialog-module/react/dialog-module.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import {
    Separator,
    type SeparatorPropsType,
} from "../../../separator/react/separator.js";
import {
    Skeleton,
    type SkeletonPropsType,
} from "../../../skeleton/react/skeleton.js";
import { Badge, type BadgePropsType } from "../badge.js";
import { dialogDefinition } from "../../../dialog/core/dialog-definition.js";
import { separatorDefinition } from "../../../separator/core/separator-definition.js";
import { skeletonDefinition } from "../../../skeleton/core/skeleton-definition.js";
import { badgeDefinition } from "../../core/badge-definition.js";

const registry: PageRegistryType = {
    Dialog(props) {
        return createElement(DialogModule, props as DialogModulePropsType);
    },
    Badge(props) {
        return createElement(Badge, props as BadgePropsType);
    },
    Separator(props) {
        return createElement(Separator, props as SeparatorPropsType);
    },
    Skeleton(props) {
        return createElement(Skeleton, props as SkeletonPropsType);
    },
};

const definitions = [
    dialogDefinition,
    badgeDefinition,
    separatorDefinition,
    skeletonDefinition,
];

const catalog: PageCatalogType = {
    components: Object.fromEntries(
        definitions.map((definition) => [
            definition.name,
            pageComponent(definition),
        ]),
    ),
    children: {
        Dialog: ["Badge", "Separator", "Skeleton"],
        Badge: [],
        Separator: [],
        Skeleton: [],
    },
};

test("a page with the three as Nodes matches the hand-written JSX", () => {
    const page = createPageDocument({
        type: "Dialog",
        props: { title: "Status" },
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
                props: { label: "Live", variant: "success" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Separator",
                props: { orientation: "vertical" },
                id: "n3",
            },
            {
                op: "add",
                parent: page.root,
                index: 2,
                type: "Skeleton",
                props: { shape: "block" },
                id: "n4",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);

    const rendered = renderToStaticMarkup(
        renderPage({ document: added.document, registry }).element,
    );

    const written = renderToStaticMarkup(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                DialogModule,
                { title: "Status" },
                createElement(
                    "div",
                    { "data-ui-node": "n2", style: { display: "contents" } },
                    createElement(Badge, { variant: "success" }, "Live"),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n3", style: { display: "contents" } },
                    createElement(Separator, { orientation: "vertical" }),
                ),
                createElement(
                    "div",
                    { "data-ui-node": "n4", style: { display: "contents" } },
                    createElement(Skeleton, { shape: "block" }),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);

    const unknown = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: "n2", props: { variant: "loud" } }],
        catalog,
    });

    expect(unknown.result.ok).toBe(false);
});
