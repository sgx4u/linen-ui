import * as components from "../../tests/components.js";
import { expect, test } from "vitest";
import { defineComponent } from "../../definitions/define-component.js";
import type {
    ComponentDefinitionType,
    ComponentSpecType,
} from "../../definitions/definition.type.js";
import { definitions } from "../../tests/components.js";
import { applyBatch } from "../batch.js";
import { catalogProblem } from "../check-catalog.js";
import { pageDocumentProblem } from "../check-document.js";
import { undoBatch } from "../history.js";
import { pageCatalog, type PageCatalogType } from "../page-catalog.js";
import {
    PageError,
    createPageDocument,
    type PageDocumentType,
    type PageNodeType,
} from "../page-document.js";
import {
    catalog,
    withChildren,
    undoing,
    oneCatalog,
    buttons,
    nodeOf,
} from "./fixtures.js";

/** A static `Box` Definition with the given fields added. */
function box(extra: Partial<ComponentSpecType>): ComponentDefinitionType {
    return defineComponent({
        name: "Box",
        description: "A box.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: {},
        classes: {},
        ...extra,
    });
}

test("a Definition keeps its children and its catalog flag", () => {
    expect(box({}).children).toEqual([]);
    expect(box({}).catalog).toBeUndefined();
    expect(box({ catalog: true }).catalog).toBeUndefined();
    expect(box({ children: "any" }).children).toBe("any");
    expect(box({ children: ["Text", "Box"], catalog: false })).toMatchObject({
        children: ["Text", "Box"],
        catalog: false,
    });
});

test("a catalog is built from Definitions, and a Batch accepts it", () => {
    const { buttonDefinition, dialogDefinition, textDefinition } = components;
    const catalog = pageCatalog(
        [dialogDefinition, buttonDefinition, textDefinition],
        { styles: { Text: ["color"] }, tokens: ["color.primary"] },
    );

    expect(Object.keys(catalog.components)).toEqual([
        "Dialog",
        "Button",
        "Text",
    ]);
    expect(catalog.children).toEqual({
        Dialog: ["Dialog", "Button", "Text"],
        Button: [],
        Text: [],
    });
    expect(catalog.components["Text"]?.styles).toEqual(["color"]);
    expect(catalog.components["Button"]?.styles).toBeUndefined();
    expect(catalog.tokens).toEqual(["color.primary"]);

    const document = createPageDocument({
        type: "Dialog",
        props: { title: "Sure?" },
        catalog,
    });
    const added = applyBatch({
        document,
        batch: [
            {
                op: "add",
                parent: document.root,
                index: 0,
                type: "Button",
                props: { label: "Yes" },
            },
            { op: "setStyle", id: "n1", styles: {} },
        ],
        catalog,
    });
    expect(added.result).toMatchObject({ ok: false, operation: 1 });

    const filled = applyBatch({
        document,
        batch: [
            {
                op: "add",
                parent: document.root,
                index: 0,
                type: "Button",
                props: { label: "Yes" },
            },
        ],
        catalog,
    });
    expect(filled.result).toMatchObject({ ok: true });
    expect(
        applyBatch({
            document: filled.document,
            batch: [
                {
                    op: "add",
                    parent: "n2",
                    index: 0,
                    type: "Button",
                    props: { label: "No" },
                },
            ],
            catalog,
        }).result,
    ).toMatchObject({ ok: false });
});

test("a helper and a name outside the list stay out of the catalog", () => {
    const text = box({ name: "Text" });
    const shelf = box({
        name: "Shelf",
        children: ["Text", "Missing", "Hidden"],
    });
    const hidden = box({ name: "Hidden", children: "any", catalog: false });
    const catalog = pageCatalog([shelf, hidden, text]);

    expect(Object.keys(catalog.components)).toEqual(["Shelf", "Text"]);
    expect(catalog.children).toEqual({ Shelf: ["Text"], Text: [] });
    expect(catalog.tokens).toBeUndefined();
});

test("two Definitions with one name are rejected", () => {
    expect(() => pageCatalog([box({}), box({})])).toThrow(PageError);
    expect(() => pageCatalog([box({}), box({})])).toThrow('Component "Box" is defined twice');
    // A helper left out of the catalog does not clash.
    expect(
        Object.keys(pageCatalog([box({}), box({ catalog: false })]).components),
    ).toEqual(["Box"]);
});

test("a Component drawn as an li is held only by one that names it", () => {
    const { children } = pageCatalog(definitions);
    const holders = (name: string) =>
        Object.keys(children).filter((holder) =>
            children[holder]?.includes(name),
        );

    expect(holders("ListItem")).toEqual(["List"]);
    expect(holders("TimelineItem")).toEqual(["Timeline"]);
    expect(children.Stack).toContain("List");
});

test("a Component that needs its parent is held only by one that names it", () => {
    const part = box({ name: "Part", needsParent: true });
    const whole = box({ name: "Whole", children: ["Part"] });
    const stack = box({ name: "Stack", children: "any" });

    expect(part.needsParent).toBe(true);
    expect("needsParent" in box({ needsParent: false })).toBe(false);
    const catalog = pageCatalog([part, whole, stack]);
    expect(catalog.children).toEqual({
        Part: [],
        Whole: ["Part"],
        Stack: ["Whole", "Stack"],
    });
    expect(
        applyBatch({
            document: createPageDocument({ type: "Stack", catalog }),
            batch: [{ op: "add", parent: "n1", index: 0, type: "Part" }],
            catalog,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Stack cannot contain Part",
    });

    // The shipped ones that throw outside their parent.
    expect(
        definitions.filter((one) => one.needsParent).map(({ name }) => name),
    ).toEqual([
        "AccordionItem",
        "DropdownMenuItem",
        "MenubarMenu",
        "TabPanel",
        "QuestionnaireItem",
    ]);
});

test("every shipped Definition states what it holds, and the whole list is a valid catalog", () => {
    expect(definitions.length).toBe(156);

    const holders = definitions
        .filter((definition) => definition.children === "any")
        .map((definition) => definition.name)
        .sort();
    expect(holders).toEqual([
        "AccordionItem",
        "ActionBar",
        "Alert",
        "AspectRatio",
        "AutoScroller",
        "ButtonGroup",
        "Card",
        "Carousel",
        "ClickAwayListener",
        "Collapsible",
        "CompareSlider",
        "Container",
        "ContextMenu",
        "Dialog",
        "DirectionProvider",
        "Drawer",
        "Empty",
        "Field",
        "FloatingWindow",
        "FocusTrap",
        "Form",
        "Grid",
        "HoverCard",
        "ListItem",
        "Marquee",
        "MediaPlayer",
        "NavigationMenuItem",
        "OverflowList",
        "Popover",
        "Portal",
        "QrCode",
        "Resizable",
        "Reveal",
        "ScrollArea",
        "ScrollHint",
        "Sheet",
        "ShowMore",
        "Sidebar",
        "Slot",
        "SmoothScroll",
        "Stack",
        "Step",
        "StickyBox",
        "TabPanel",
        "TimelineItem",
        "Toolbar",
        "Tooltip",
        "TraceItem",
        "Typeset",
        "Virtualizer",
    ]);
    expect(
        definitions
            .filter(
                (definition) =>
                    definition.children !== "any" &&
                    definition.children.length > 0,
            )
            .map((definition) => [definition.name, definition.children]),
    ).toEqual([
        ["Accordion", ["AccordionItem"]],
        ["Attachment", ["Button", "Link"]],
        ["Breadcrumb", ["Link"]],
        ["DropdownMenu", ["DropdownMenuItem"]],
        ["Label", ["Avatar", "Badge", "Icon", "Image", "Text"]],
        ["Link", ["Avatar", "Badge", "Icon", "Image", "Text"]],
        ["List", ["ListItem"]],
        ["Menubar", ["MenubarMenu"]],
        ["MenubarMenu", ["DropdownMenuItem"]],
        ["Message", ["Icon", "Image", "Link", "Loader", "Text"]],
        ["NavigationMenu", ["NavigationMenuItem"]],
        ["Stepper", ["Step"]],
        ["Tabs", ["TabPanel"]],
        ["Timeline", ["TimelineItem"]],
        ["Trace", ["TraceItem"]],
        ["TreeItem", ["TreeItem"]],
        ["TreeView", ["TreeItem"]],
        ["VisuallyHidden", ["Link", "Text"]],
        ["Agent", ["AgentLine"]],
        ["AgentLine", ["AgentLine"]],
        [
            "Chat",
            [
                "Agent",
                "Attachment",
                "Checkpoint",
                "ConversationMarker",
                "Message",
                "Text",
            ],
        ],
        ["Questionnaire", ["QuestionnaireItem"]],
    ]);
    expect(
        definitions.filter((definition) => definition.catalog === false),
    ).toEqual([]);

    const catalog = pageCatalog(definitions);
    expect(Object.keys(catalog.components).length).toBe(156);
    const document = createPageDocument({ type: "Container", catalog });
    expect(pageDocumentProblem({ document, catalog })).toBeUndefined();
    expect(
        applyBatch({
            document,
            batch: [
                {
                    op: "add",
                    parent: document.root,
                    index: 0,
                    type: "List",
                },
                {
                    op: "add",
                    parent: "n2",
                    index: 0,
                    type: "Text",
                    props: { text: "no" },
                },
            ],
            catalog,
        }).result,
    ).toEqual({
        ok: false,
        operation: 1,
        reason: "List cannot contain Text",
    });
});

test("the catalog owns copies: changing it changes no Definition or input", () => {
    const first = box({ name: "A", children: "any" });
    const second = box({ name: "B", children: "any" });
    const styles = ["gap"];
    const tokens = ["space.1"];
    const catalog = pageCatalog([first, second], {
        styles: { A: styles },
        tokens,
    });

    (catalog.children["A"] as string[]).push("X");
    expect(catalog.children["B"]).toEqual(["A", "B"]);

    (catalog.components["A"]?.schema.properties as Record<string, unknown>)[
        "evil"
    ] = {};
    expect(first.schema.properties).toEqual({});

    styles.push("color");
    tokens.push("space.2");
    expect(catalog.components["A"]?.styles).toEqual(["gap"]);
    expect(catalog.tokens).toEqual(["space.1"]);
});

test("a heading entry is copied too", () => {
    const heading = { prop: "level", levels: { "1": 1 } } as const;
    const catalog = pageCatalog([
        box({
            heading,
            props: { level: { type: "enum", values: ["1"] } },
        }),
    ]);
    expect(catalog.components["Box"]?.heading).toEqual(heading);
    expect(catalog.components["Box"]?.heading).not.toBe(heading);
});

test("a Definition read from JSON with no children field holds nothing", () => {
    const { children: _children, ...stored } = box({});
    const catalog = pageCatalog([stored as ComponentDefinitionType]);
    expect(catalog.children).toEqual({ Box: [] });
});

const brokenCatalogs: [string, unknown][] = [
    ["null", null],
    ["a number", 5],
    ["an array", []],
    ["empty", {}],
    ["no children", { components: {} }],
    ["no components", { children: {} }],
    ["components null", { components: null, children: {} }],
    ["tokens a string", { ...catalog, tokens: "space.4" }],
    ["tokens with a number", { ...catalog, tokens: [1] }],
    [
        "a children entry that is a string",
        { ...catalog, children: { Stack: "Button" } },
    ],
    ["a null entry", { ...catalog, components: { Stack: null } }],
    [
        "a name that is not text",
        {
            ...catalog,
            components: { Stack: { ...catalog.components["Stack"], name: 1 } },
        },
    ],
    [
        "a pattern that is not text",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], pattern: null },
            },
        },
    ],
    ...[["static"], JSON.parse('{"toString":1}')].map(
        (pattern): [string, unknown] => [
            `the pattern ${JSON.stringify(pattern)}`,
            {
                ...catalog,
                components: {
                    Stack: { ...catalog.components["Stack"], pattern },
                },
            },
        ],
    ),
    [
        "a pattern that is only an inherited name",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], pattern: "toString" },
            },
        },
    ],
    [
        "no schema",
        {
            ...catalog,
            components: {
                Stack: { name: "Stack", pattern: "static", parts: [] },
            },
        },
    ],
    [
        "no parts",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], parts: undefined },
            },
        },
    ],
    [
        "a null part",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], parts: [null] },
            },
        },
    ],
    [
        "styles a string",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], styles: "gap" },
            },
        },
    ],
    [
        "heading null",
        {
            ...catalog,
            components: {
                Stack: { ...catalog.components["Stack"], heading: null },
            },
        },
    ],
    [
        "heading with a level that is no number",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    heading: { prop: "title", level: "3" },
                },
            },
        },
    ],
    [
        "heading without levels",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    heading: { prop: "level" },
                },
            },
        },
    ],
    [
        "heading without prop",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    heading: { levels: {} },
                },
            },
        },
    ],
    [
        "schema without properties",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    schema: { required: [] },
                },
            },
        },
    ],
    [
        "schema without required",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    schema: { properties: {} },
                },
            },
        },
    ],
    [
        "a property that is null",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    schema: { properties: { x: null }, required: [] },
                },
            },
        },
    ],
    [
        "an enum that is not a list",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    schema: {
                        properties: { x: { type: "string", enum: "a" } },
                        required: [],
                    },
                },
            },
        },
    ],
    [
        "a default that is a function",
        {
            ...catalog,
            components: {
                Stack: {
                    ...catalog.components["Stack"],
                    schema: {
                        properties: { x: { type: "string", default: () => 1 } },
                        required: [],
                    },
                },
            },
        },
    ],
];

test("a catalog that is not valid is a rejection, a failure or a PageError", () => {
    const document = withChildren();
    const reason = "the catalog is not valid";

    for (const [name, broken] of brokenCatalogs) {
        const given = broken as PageCatalogType;

        for (const batch of [[], [{ op: "remove", id: "a" }]]) {
            const outcome = applyBatch({ document, batch, catalog: given });
            expect(outcome.result, name).toEqual({
                ok: false,
                operation: 0,
                reason,
            });
            expect(outcome.document).toBe(document);
        }

        expect(
            () => createPageDocument({ type: "Stack", catalog: given }),
            name,
        ).toThrow(new PageError(reason));

        const stepped = undoBatch({
            document,
            history: undoing([]),
            catalog: given,
        });
        expect(stepped.result, name).toEqual({ ok: false, reason });
        expect(stepped.document).toBe(document);
    }
});

test("a catalog key that differs from the component name is not valid", () => {
    const alias = {
        components: {
            Alias: { ...oneCatalog.components["S"], name: "Leaf" },
        },
        children: { Alias: [] },
    } as unknown as PageCatalogType;

    expect(catalogProblem(alias)).toBe("the catalog is not valid");
    expect(catalogProblem(oneCatalog)).toBeUndefined();

    const outcome = applyBatch({
        document: createPageDocument({ type: "S", catalog: oneCatalog }),
        catalog: alias,
        batch: [{ op: "add", parent: "n1", type: "Alias", index: 0 }],
    });
    expect(outcome.result.ok).toBe(false);
});

test("pageDocumentProblem checks a whole document with the Batch rules", () => {
    const deep: PageCatalogType = {
        ...catalog,
        children: { ...catalog.children, Button: ["Frame"], Frame: ["Button"] },
    };

    const nested: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { ...nodeOf("n1", "Stack"), children: ["b"] },
            b: { ...nodeOf("b", "Button", { label: "A" }), children: ["f"] },
            f: { ...nodeOf("f", "Frame"), children: ["d"] },
            d: nodeOf("d", "Button", { label: "B" }),
        },
    };

    expect(
        pageDocumentProblem({ document: buttons(), catalog }),
    ).toBeUndefined();
    expect(pageDocumentProblem({ document: nested, catalog: deep })).toBe("interactive Nodes cannot be nested");

    const rootless = { ...nested, root: "gone" };
    expect(pageDocumentProblem({ document: rootless, catalog })).toBe("the Page document is not valid");

    expect(
        pageDocumentProblem({ document: nested, catalog: null as never }),
    ).toBe("the catalog is not valid");

    const styled: PageDocumentType = {
        ...nested,
        nodes: {
            ...nested.nodes,
            n1: {
                ...(nested.nodes["n1"] as PageNodeType),
                style: { gap: "bg.red" },
            },
        },
    };

    expect(
        pageDocumentProblem({
            document: styled,
            catalog: { ...deep, tokens: ["space.4"] },
        }),
    ).toBe('Stack.gap uses Token "bg.red", which is not defined');
});
