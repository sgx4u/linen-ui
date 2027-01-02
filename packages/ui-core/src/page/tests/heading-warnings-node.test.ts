import { expect, test } from "vitest";
import { defineComponent } from "../../definitions/define-component.js";
import type { ComponentSpecType } from "../../definitions/definition.type.js";
import { applyBatch } from "../batch.js";
import { headingWarnings } from "../heading-warnings.js";
import {
    cardDefinition,
    dialogDefinition,
    stackDefinition,
    textDefinition,
} from "../../tests/components.js";
import {
    pageCatalog,
    pageComponent,
    type PageCatalogType,
} from "../page-catalog.js";
import {
    type PageDocumentType,
    type MutableDocumentType,
    createPageDocument,
} from "../page-document.js";
import { catalog, stack } from "./fixtures.js";

const elements = ["h1", "h2", "h3", "h4", "h5", "h6", "p", "span"];

/** The shape of the styled Text: `as` is the element, not a level. */
function textInput(): ComponentSpecType {
    return {
        name: "Text",
        description: "Words: a heading, a paragraph, or a phrase.",
        pattern: "static",
        parts: { root: { element: "p" } },
        props: {
            text: { type: "text", required: true },
            as: { type: "enum", values: elements, default: "p" },
        },
        classes: {},
        heading: {
            prop: "as",
            levels: { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 },
        },
    };
}

const textStack = defineComponent({
    name: "Stack",
    description: "Holds its children in a column.",
    pattern: "static",
    parts: { root: { element: "div" } },
    props: {},
    classes: {},
});

const textCatalog: PageCatalogType = {
    components: {
        Stack: pageComponent(textStack, ["gap"]),
        Text: pageComponent(defineComponent(textInput())),
    },
    children: { Stack: ["Stack", "Text"] },
};

/**
 * The warnings of a page with one Text for each `as` value, where
 * `undefined` leaves `as` out, or the reason the Batch is rejected.
 */
function warnings(values: readonly (string | undefined)[]): unknown {
    const page = createPageDocument({ type: "Stack", catalog: textCatalog });

    const { result } = applyBatch({
        document: page,
        batch: values.map((as, index) => ({
            op: "add",
            parent: page.root,
            index,
            type: "Text",
            props: as === undefined ? { text: "Words" } : { text: "Words", as },
        })),
        catalog: textCatalog,
    });

    return result.ok ? result.warnings : result.reason;
}

test("Text Nodes that go from h1 to h3 report the skipped level", () => {
    expect(warnings(["h1", "h3"])).toEqual(["heading level skips from 1 to 3"]);
    expect(warnings(["h1", "h2", "h3"])).toEqual([]);
});

test("a Text drawn as a paragraph or a phrase is not a heading", () => {
    expect(warnings(["h1", "p", "span", undefined, "h2"])).toEqual([]);

    expect(warnings(["h1", "p", "span", undefined, "h3"])).toEqual([
        "heading level skips from 1 to 3",
    ]);

    expect(warnings(["p", undefined])).toEqual([]);
});

test("the title a Card or a Dialog draws is a heading, when it has words", () => {
    const shipped = pageCatalog([
        cardDefinition,
        dialogDefinition,
        stackDefinition,
        textDefinition,
    ]);
    /** The warnings of a page with an h1, then these Nodes. */
    const after = (...nodes: { type: string; props: object }[]) => {
        const page = createPageDocument({ type: "Stack", catalog: shipped });
        const title = { type: "Text", props: { text: "Home", as: "h1" } };
        const { result } = applyBatch({
            document: page,
            batch: [title, ...nodes].map((node, index) => ({
                op: "add",
                parent: page.root,
                index,
                ...node,
            })),
            catalog: shipped,
        });

        return result.ok ? result.warnings : result.reason;
    };
    const card = { type: "Card", props: { title: "Plan" } };
    const section = { type: "Text", props: { text: "Plans", as: "h2" } };
    const small = { type: "Text", props: { text: "Terms", as: "h4" } };

    expect(after(section, card, small)).toEqual([]);
    expect(after(card)).toEqual(["heading level skips from 1 to 3"]);
    for (const props of [{}, { title: " " }]) {
        expect(after({ type: "Card", props })).toEqual([]);
    }
});

test("a dialog is read apart from the page around it", () => {
    const shipped = pageCatalog([
        cardDefinition,
        dialogDefinition,
        stackDefinition,
        textDefinition,
    ]);
    const page = createPageDocument({ type: "Stack", catalog: shipped });
    /** The warnings of a dialog with one Node inside, an h1 and a Card. */
    const around = (inside: { type: string; props: object }, as = "h1") => {
        const { result } = applyBatch({
            document: page,
            batch: [
                {
                    parent: page.root,
                    type: "Dialog",
                    props: { title: "Ask" },
                    id: "d1",
                },
                { parent: "d1", ...inside },
                {
                    parent: page.root,
                    type: "Text",
                    props: { text: "Home", as },
                    index: 1,
                },
                {
                    parent: page.root,
                    type: "Card",
                    props: { title: "Plan" },
                    index: 2,
                },
            ].map((node) => ({ op: "add", index: 0, ...node })),
            catalog: shipped,
        });

        return result.ok ? result.warnings : result.reason;
    };

    expect(around({ type: "Card", props: { title: "In" } })).toEqual([
        "heading level skips from 1 to 3",
    ]);
    expect(
        around({ type: "Text", props: { text: "In", as: "h4" } }, "h2"),
    ).toEqual([
        "heading level skips from 2 to 4",
        "the first heading is level 2",
    ]);

    // A dialog whose Definition states no heading.
    const { heading: _, ...plain } = shipped.components["Dialog"]!;
    const catalog = {
        ...shipped,
        components: { ...shipped.components, Dialog: plain },
    };
    const batch = [
        {
            parent: page.root,
            type: "Dialog",
            props: { title: "Ask" },
            id: "d1",
        },
        { parent: "d1", type: "Text", props: { text: "In", as: "h3" } },
    ].map((node) => ({ op: "add", index: 0, ...node }));
    const { result } = applyBatch({ document: page, batch, catalog });
    expect(result.ok && result.warnings).toEqual([]);
});

test("a first heading that is not level 1 is reported", () => {
    expect(warnings(["p", "h2"])).toEqual(["the first heading is level 2"]);
});

test("a catalog entry copies what the Page document checks", () => {
    expect(textCatalog.components["Stack"]).toEqual({
        name: "Stack",
        pattern: "static",
        parts: [{}],
        schema: textStack.schema,
        styles: ["gap"],
    });

    expect(textCatalog.components["Text"]?.heading).toEqual({
        prop: "as",
        levels: { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 },
    });

    const button = defineComponent({
        name: "Button",
        description: "Runs an action.",
        pattern: "button",
        parts: {
            root: { element: "button", role: "button", nameRequired: true },
        },
        props: { label: { type: "text", required: true } },
        classes: {},
    });

    expect(pageComponent(button).parts).toEqual([{ nameRequired: true }]);
});

test("a skipped heading level is a warning and a step of one is not", () => {
    const source = stack();

    /** The result of adding one Heading of each level under the root. */
    const levels = (values: string[]) =>
        applyBatch({
            document: source,
            batch: values.map((level, index) => ({
                op: "add",
                parent: "n1",
                index,
                type: "Heading",
                props: { level },
            })),
            catalog,
        }).result;

    expect(levels(["1", "2"])).toMatchObject({ ok: true, warnings: [] });

    expect(levels(["2"])).toMatchObject({
        warnings: ["the first heading is level 2"],
    });

    expect(levels(["1", "3"])).toMatchObject({
        warnings: ["heading level skips from 1 to 3"],
    });

    expect(
        applyBatch({
            document: source,
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Heading",
                    props: {},
                },
            ],
            catalog,
        }).result,
    ).toMatchObject({ warnings: [] });

    expect(
        applyBatch({ document: source, batch: [], catalog }).result,
    ).toMatchObject({
        warnings: [],
    });
});

test("a heading Prop that is not a text is not a heading", () => {
    const document: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Heading",
                props: { level: 3 },
                children: [],
            },
        },
    };

    expect(
        headingWarnings({
            document: structuredClone(document) as MutableDocumentType,
            catalog,
        }),
    ).toEqual([]);
});

test("a heading Prop that a Node does not hold counts as its default", () => {
    const panel = defineComponent({
        name: "Panel",
        description: "A titled block.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: { as: { type: "enum", values: ["h2", "h3"], default: "h3" } },
        classes: {},
        heading: { prop: "as", levels: { h2: 2, h3: 3 } },
    });
    const panels = pageCatalog([panel]);

    expect(
        applyBatch({
            document: createPageDocument({ type: "Panel", catalog: panels }),
            batch: [{ op: "update", id: "n1", props: { as: null } }],
            catalog: panels,
        }).result,
    ).toMatchObject({ warnings: ["the first heading is level 3"] });
});
