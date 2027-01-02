import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { createPageHistory } from "../history.js";
import { createPageDocument, type PageDocumentType } from "../page-document.js";
import { mixedCatalog, stack, catalog, runBatch } from "./fixtures.js";

test("add, update and remove report the Nodes and Props they changed", () => {
    const source = stack();
    const before = structuredClone(source);
    const definitions = mixedCatalog();

    const added = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Save", tags: ["a"] },
            },
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Dialog",
                props: { title: "Confirm" },
                id: "dialog",
            },
            {
                op: "add",
                parent: "dialog",
                index: 0,
                type: "PricingTier",
                props: {},
                id: "tier",
            },
            {
                op: "update",
                id: "n2",
                props: { label: "Next", tags: ["b"] },
            },
            { op: "update", id: "tier", props: { highlighted: true } },
        ],
        catalog: definitions,
    });

    expect(source).toEqual(before);

    expect(added.result).toEqual({
        ok: true,
        changed: {
            n2: ["label", "tags", "disabled", "variant"],
            dialog: ["title", "children"],
            tier: ["highlighted"],
            n1: ["children"],
        },
        warnings: [],
    });

    const document = added.document;

    expect(document.nodes["n1"]?.children).toEqual(["dialog", "n2"]);

    expect(document.nodes["n2"]?.props).toEqual({
        label: "Next",
        disabled: false,
        variant: "primary",
        tags: ["b"],
    });

    expect(document.nodes["dialog"]?.children).toEqual(["tier"]);

    const removed = applyBatch({
        document: document,
        batch: [{ op: "remove", id: "dialog" }],
        catalog: definitions,
    });

    expect(removed.result).toEqual({
        ok: true,
        changed: {
            dialog: ["title"],
            tier: ["highlighted"],
            n1: ["children"],
        },
        warnings: [],
    });

    expect(removed.document.nodes["n1"]?.children).toEqual(["n2"]);
    expect(removed.document.nodes["dialog"]).toBeUndefined();
    expect(removed.document.nodes["tier"]).toBeUndefined();

    expect(JSON.parse(JSON.stringify(removed.document))).toEqual(
        removed.document,
    );

    expect(JSON.parse(JSON.stringify(removed.result))).toEqual(removed.result);
});

test("an empty Batch changes nothing", () => {
    const source = stack();

    const outcome = applyBatch({
        document: source,
        batch: [],
        catalog: mixedCatalog(),
    });

    expect(outcome.result).toEqual({ ok: true, changed: {}, warnings: [] });
    expect(outcome.document).toEqual(source);
    expect(outcome.document).toBe(source);
});

test("a Button with no label and a nested Button are rejected", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const blank = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "  " },
            },
        ],
        catalog: definitions,
    });

    expect(blank.document).toBe(source);

    expect(blank.result).toEqual({
        ok: false,
        operation: 0,
        reason: "Button needs an accessible name: write it in label, even where no words show",
    });

    const nested = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Save" },
                id: "outer",
            },
            {
                op: "add",
                parent: "outer",
                index: 0,
                type: "Button",
                props: { label: "Inner" },
            },
        ],
        catalog: definitions,
    });

    expect(nested.document).toBe(source);

    expect(nested.result).toEqual({
        ok: false,
        operation: 1,
        reason: "interactive Nodes cannot be nested",
    });

    const untitled = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Dialog",
                props: { title: "" },
            },
        ],
        catalog: definitions,
    });

    expect(untitled.result).toEqual({
        ok: false,
        operation: 0,
        reason: "Dialog needs a title",
    });
});

test("an invalid Operation at any index leaves the document unchanged", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const valid = [
        {
            op: "add",
            parent: "n1",
            index: 0,
            type: "Button",
            props: { label: "A" },
            id: "a",
        },
        {
            op: "add",
            parent: "n1",
            index: 1,
            type: "Button",
            props: { label: "B" },
            id: "b",
        },
        { op: "update", id: "a", props: { label: "A2" } },
    ];

    const bad = { op: "update", id: "missing", props: { label: "Z" } };

    for (let index = 0; index <= valid.length; index += 1) {
        const batch = [...valid.slice(0, index), bad, ...valid.slice(index)];

        const outcome = applyBatch({
            document: source,
            batch: batch,
            catalog: definitions,
        });

        expect(outcome.document).toBe(source);

        expect(outcome.result).toEqual({
            ok: false,
            operation: index,
            reason: 'Node "missing" was not found',
        });
    }

    expect(JSON.parse(JSON.stringify(valid))).toEqual(valid);
});

test("creating a Button copies Props and fills defaults", () => {
    const props = { label: "Save" };

    const button = createPageDocument({
        type: "Button",
        props,
        catalog: mixedCatalog(),
        generateId: () => "root",
    });

    props.label = "Changed";

    expect(button.nodes["root"]?.props).toEqual({
        label: "Save",
        disabled: false,
        variant: "primary",
    });

    expect(() =>
        createPageDocument({
            type: "Button",
            props: { label: "" },
            catalog: mixedCatalog(),
        }),
    ).toThrow("Button needs an accessible name");
});

test("a repeated Prop is listed once, and a Dialog may sit beside a Button", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const outcome = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Open" },
                id: "open",
            },
            {
                op: "add",
                parent: "n1",
                index: 1,
                type: "Dialog",
                props: { title: "Confirm" },
                id: "ask",
            },
            { op: "update", id: "open", props: { label: "Opened" } },
            {
                op: "update",
                id: "open",
                props: { label: "Again", disabled: true },
            },
        ],
        catalog: definitions,
    });

    expect(outcome.result).toEqual({
        ok: true,
        changed: {
            open: ["label", "disabled", "variant"],
            ask: ["title"],
            n1: ["children"],
        },
        warnings: [],
    });

    const entry = definitions.components["Stack"];
    if (entry === undefined) throw new Error("missing Stack");

    const lost = applyBatch({
        document: outcome.document,
        batch: [{ op: "update", id: "ask", props: { title: "x" } }],
        catalog: { components: { Stack: entry }, children: {} },
    });

    expect(lost.result).toEqual({
        ok: false,
        operation: 0,
        reason: 'Component "Dialog" is not defined',
    });
});

test("indexes, ids, parents, and containers are checked before anything changes", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const cases = [
        {
            batch: [null],
            reason: "operation is not add, update, remove, move, or setStyle",
        },
        {
            batch: [{ op: "paint", id: "n1" }],
            reason: "operation is not add, update, remove, move, or setStyle",
        },
        {
            batch: [{ op: "add", index: 0, type: "Button" }],
            reason: "add needs a parent Node id",
        },
        {
            batch: [{ op: "add", parent: "missing", index: 0, type: "Button" }],
            reason: 'Node "missing" was not found',
        },
        {
            batch: [{ op: "add", parent: "n1", index: 0 }],
            reason: "add needs a Component type",
        },
        {
            batch: [{ op: "add", parent: "n1", index: 0, type: "Nope" }],
            reason: 'Component "Nope" is not defined',
        },
        {
            batch: [{ op: "add", parent: "n1", index: 1.5, type: "Stack" }],
            reason: "index must be a whole number from 0",
        },
        {
            batch: [{ op: "add", parent: "n1", index: 4, type: "Stack" }],
            reason: "index 4 is outside 0..0",
        },
        {
            batch: [{ op: "add", parent: "n1", index: 0, type: "Note" }],
            reason: "Stack cannot contain Note",
        },
        {
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Button",
                    props: [],
                },
            ],
            reason: "props must be an object",
        },
        {
            batch: [{ op: "add", parent: "n1", index: 0, type: "Gap" }],
            reason: "Gap.missing is required",
        },
        {
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Heading",
                    props: { text: "Hello" },
                },
            ],
            reason: "Heading.tone is required",
        },
        {
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Button",
                    id: "n1",
                    props: { label: "Save" },
                },
            ],
            reason: 'Node id "n1" already exists',
        },
        {
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Button",
                    id: "bad id",
                    props: { label: "Save" },
                },
            ],
            reason: 'Node id "bad id" is not allowed',
        },
        {
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Stack",
                    id: () => undefined,
                },
            ],
            reason: "Node id an unsupported value is not allowed",
        },
        {
            batch: [{ op: "update", props: { label: "Save" } }],
            reason: "update needs a Node id",
        },
        {
            batch: [{ op: "update", id: "n1", props: [] }],
            reason: "props must be an object",
        },
        {
            batch: [{ op: "update", id: "n1", props: {} }],
            reason: "update needs at least one Prop",
        },
        {
            batch: [{ op: "remove" }],
            reason: "remove needs a Node id",
        },
        {
            batch: [{ op: "remove", id: "n1" }],
            reason: "the root Node cannot be removed",
        },
        {
            batch: [{ op: "remove", id: "missing" }],
            reason: 'Node "missing" was not found',
        },
    ];

    for (const entry of cases) {
        const outcome = applyBatch({
            document: source,
            batch: entry.batch,
            catalog: definitions,
        });

        expect(outcome.document).toBe(source);

        expect(outcome.result).toEqual({
            ok: false,
            operation: 0,
            reason: entry.reason,
        });
    }

    const generated = applyBatch({
        document: source,
        batch: [{ op: "add", parent: "n1", index: 0, type: "Stack" }],
        catalog: definitions,
        generateId: () => "n1",
    });

    expect(generated.result).toEqual({
        ok: false,
        operation: 0,
        reason: "the id generator did not return a new Node id",
    });

    const circled: Record<string, unknown> = {};
    circled["self"] = circled;

    expect(
        applyBatch({
            document: source,
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Stack",
                    id: circled,
                },
            ],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Node id an unsupported value is not allowed",
    });
});

test("a container that is not in the catalog cannot take a child", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const framed = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Frame",
                id: "frame",
            },
            {
                op: "add",
                parent: "frame",
                index: 0,
                type: "Button",
                props: { label: "Save" },
            },
        ],
        catalog: definitions,
    });

    expect(framed.result).toEqual({
        ok: false,
        operation: 1,
        reason: "Frame cannot contain Button",
    });

    const root = source.nodes["n1"];
    if (root === undefined) throw new Error("missing root");

    const ghost: PageDocumentType = {
        root: source.root,
        nodes: { n1: { ...root, type: "Ghost" } },
    };

    expect(
        applyBatch({
            document: ghost,
            batch: [{ op: "add", parent: "n1", index: 0, type: "Stack" }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: 'Component "Ghost" is not defined',
    });

    expect(
        applyBatch({ document: source, batch: [], catalog: definitions })
            .document.nodes["n1"]?.type,
    ).toBe("Stack");

    expect(
        applyBatch({
            document: { root: "missing", nodes: {} } as PageDocumentType,
            batch: [],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "the Page document is not valid",
    });
});

test("every rejection returns the history it was given", () => {
    const history = createPageHistory(3);
    const document = stack();

    const notList = applyBatch({
        document,
        batch: {},
        catalog,
        history,
        origin: "user",
    });
    expect(notList.history).toBe(history);

    const broken = applyBatch({
        document: { root: "x", nodes: {} },
        batch: [],
        catalog,
        history,
        origin: "user",
    });
    expect(broken.history).toBe(history);

    const noOrigin = applyBatch({
        document,
        batch: [],
        catalog,
        history,
    });
    expect(noOrigin.result.ok).toBe(false);
    expect(noOrigin.history).toBe(history);

    expect(runBatch(document, {}).history).toBeUndefined();
});

test("an Operation that throws is a rejection that names its index", () => {
    /**
     * The outcome of a recorded Batch that styles and then adds with this id
     * generator.
     */
    const thrown = (generateId: () => string) =>
        applyBatch({
            document: stack(),
            batch: [
                { op: "setStyle", id: "n1", styles: { gap: "space.4" } },
                { op: "add", parent: "n1", index: 0, type: "Stack" },
            ],
            catalog,
            generateId,
            history: createPageHistory(5),
            origin: "user",
        });

    const error = thrown(() => {
        throw new Error("no more ids");
    });

    expect(error.result).toEqual({
        ok: false,
        operation: 1,
        reason: "the Operation failed: no more ids",
    });
    expect(error.history).toEqual(createPageHistory(5));

    const text = thrown(() => {
        throw "plain text";
    });

    expect(text.result).toMatchObject({
        operation: 1,
        reason: "the Operation failed: plain text",
    });
});

test.each([
    [-1, "index must be a whole number from 0"],
    [1, "index 1 is outside 0..0"],
])(
    "an add at %i under an empty parent is refused in words",
    (index, reason) => {
        expect(
            applyBatch({
                document: stack(),
                catalog,
                batch: [{ op: "add", parent: "n1", index, type: "Stack" }],
            }).result,
        ).toEqual({ ok: false, operation: 0, reason });
    },
);
