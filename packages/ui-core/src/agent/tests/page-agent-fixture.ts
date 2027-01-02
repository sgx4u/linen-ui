import {
    badgeDefinition,
    buttonDefinition,
    buttonGroupDefinition,
    cardDefinition,
    containerDefinition,
    dialogDefinition,
    linkDefinition,
    progressDefinition,
    slotDefinition,
    statsDefinition,
    tableDefinition,
    textDefinition,
} from "../../tests/components.js";
import type { ComponentDefinitionType } from "../../definitions/definition.type.js";
import { applyBatch } from "../../page/batch.js";
import { type PageCatalogType, pageCatalog } from "../../page/page-catalog.js";
import {
    createPageDocument,
    type PageDocumentType,
} from "../../page/page-document.js";
import type { AgentSessionType } from "../change-page.js";

/** The Definitions the Page agent tests use. */
export const pageDefinitions: ComponentDefinitionType[] = [
    containerDefinition,
    cardDefinition,
    buttonDefinition,
    badgeDefinition,
    progressDefinition,
    tableDefinition,
    textDefinition,
    linkDefinition,
    dialogDefinition,
    slotDefinition,
    buttonGroupDefinition,
    statsDefinition,
];

/** The catalog of `pageDefinitions`. */
const pageCatalogOf: PageCatalogType = pageCatalog(pageDefinitions);

/**
 * A session whose document is a Container root `n1`, with `batch` applied
 * when given; throws when the Batch is rejected.
 */
export function pageSession(input?: {
    readonly batch?: readonly unknown[];
}): AgentSessionType {
    let document: PageDocumentType = createPageDocument({
        type: "Container",
        catalog: pageCatalogOf,
        generateId: () => "n1",
    });

    if (input?.batch !== undefined) {
        const outcome = applyBatch({
            document,
            batch: input.batch,
            catalog: pageCatalogOf,
        });
        if (!outcome.result.ok) {
            throw new Error(outcome.result.reason);
        }
        document = outcome.document;
    }

    return {
        document,
        catalog: pageCatalogOf,
        components: pageDefinitions,
    };
}

/**
 * A Container with a Card, two Buttons, a Badge, a Progress, a Table,
 * and a Text.
 */
export function filledSession(): AgentSessionType {
    return pageSession({
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Card",
                id: "c1",
                props: { title: "Plan" },
            },
            {
                op: "add",
                parent: "c1",
                index: 0,
                type: "Badge",
                id: "g1",
                props: { label: "New" },
            },
            {
                op: "add",
                parent: "c1",
                index: 1,
                type: "Button",
                id: "b1",
                props: { label: "Open" },
            },
            {
                op: "add",
                parent: "c1",
                index: 2,
                type: "Button",
                id: "b2",
                props: { label: "Open" },
            },
            {
                op: "add",
                parent: "n1",
                index: 1,
                type: "Progress",
                id: "p1",
                props: { value: 20 },
            },
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Table",
                id: "t1",
                props: {
                    columns: ["Name"],
                    rows: ["Ada"],
                },
            },
            {
                op: "add",
                parent: "n1",
                index: 3,
                type: "Text",
                id: "x1",
                props: { text: "Hello world" },
            },
        ],
    });
}
