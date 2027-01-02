import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { pageDocumentProblem } from "../check-document.js";
import { headingWarnings } from "../heading-warnings.js";
import { createPageHistory, undoBatch, redoBatch } from "../history.js";
import type { PageCatalogType } from "../page-catalog.js";
import {
    type MutableNodeType,
    readParentIds,
    type PageDocumentType,
    type PageNodeType,
    type MutableDocumentType,
    createPageDocument,
    PageError,
} from "../page-document.js";
import { subtreeIds } from "../tree.js";
import {
    catalog,
    node,
    withChildren,
    oneCatalog,
    onePage,
    stack,
    undoing,
    empty,
    runBatch,
    addStack,
    chain,
    sparse,
} from "./fixtures.js";

/** A Stack Node with no Props or children, with `patch` applied. */
function nodeWith(id: string, patch?: Partial<PageNodeType>): PageNodeType {
    return {
        id,
        type: "Stack",
        props: {},
        children: [],
        ...patch,
    };
}

test.each([
    { name: "a root that is not an id", document: { root: 1, nodes: {} } },
    {
        name: "a root that is a list of one id",
        document: { root: ["n1"], nodes: { n1: nodeWith("n1") } },
    },
    { name: "nodes that are null", document: { root: "n1", nodes: null } },
    { name: "nodes that are a number", document: { root: "n1", nodes: 1 } },
    { name: "nodes that are a list", document: { root: "n1", nodes: [] } },
    { name: "a missing root", document: { root: "n1", nodes: {} } },
    {
        name: "a null Node",
        document: { root: "n1", nodes: { n1: null } },
    },
    {
        name: "a Node that is a number",
        document: { root: "n1", nodes: { n1: 1 } },
    },
    {
        name: "a Node that is a list",
        document: { root: "n1", nodes: { n1: [] } },
    },
    {
        name: "a Node id that does not match its key",
        document: { root: "n1", nodes: { n1: nodeWith("other") } },
    },
    {
        name: "a Node type that is not text",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), type: 1 } },
        },
    },
    {
        name: "props that are null",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), props: null } },
        },
    },
    {
        name: "props that are a number",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), props: 1 } },
        },
    },
    {
        name: "props that are a list",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), props: [] } },
        },
    },
    {
        name: "children that are not a list",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), children: "n2" } },
        },
    },
    {
        name: "children that are the text of an id",
        document: {
            root: "n1",
            nodes: {
                n1: { ...nodeWith("n1"), children: "b" },
                b: nodeWith("b"),
            },
        },
    },
    {
        name: "a child that is a list of one id",
        document: {
            root: "n1",
            nodes: {
                n1: { ...nodeWith("n1"), children: [["b"]] },
                b: nodeWith("b"),
            },
        },
    },
    {
        name: "a child that is not an id",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), children: [1] } },
        },
    },
    {
        name: "a child that is not in the document",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), children: ["n2"] } },
        },
    },
    {
        name: "a style that is not an object",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), style: null } },
        },
    },
    {
        name: "a style that is a list",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), style: [] } },
        },
    },
    {
        name: "a style value that is not a string",
        document: {
            root: "n1",
            nodes: { n1: { ...nodeWith("n1"), style: { gap: 1 } } },
        },
    },
])("$name is not a Page document", ({ document }) => {
    expect(readParentIds(document as PageDocumentType)).toBe("the Page document is not valid");
});

test("a tree of Nodes is a Page document", () => {
    const page: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { ...nodeWith("n1"), children: ["n2"] },
            n2: { ...nodeWith("n2"), style: { gap: "space.4" } },
        },
    };
    expect(readParentIds(page)).toBeInstanceOf(Map);
});

const invalid = "the Page document is not valid";

/** A document built from the child ids of each Node, valid or not. */
function tree(root: string, nodes: Record<string, string[]>): PageDocumentType {
    return {
        root,
        nodes: Object.fromEntries(
            Object.entries(nodes).map(([id, children]) => [
                id,
                node(id, children),
            ]),
        ),
    };
}

test("a tree is valid and its parents are read in one pass", () => {
    const source = withChildren();

    expect(readParentIds(source)).toEqual(
        new Map([
            ["a", "n1"],
            ["b", "n1"],
            ["c", "a"],
        ]),
    );
});

test("a cycle, a second parent, or a repeated child is not a tree", () => {
    const cases: Record<string, PageDocumentType> = {
        "a cycle away from the root": tree("r", { r: [], x: ["y"], y: ["x"] }),
        "a cycle that takes in the root": tree("r", { r: ["x"], x: ["r"] }),
        "a Node that is its own child": tree("r", { r: ["r"] }),
        "a Node with two parents": tree("r", {
            r: ["a", "b"],
            a: ["c"],
            b: ["c"],
            c: [],
        }),
        "a child listed twice": tree("r", { r: ["a", "a"], a: [] }),
        "a Node nobody lists": tree("r", { r: [], lost: [] }),
        "a cycle below the root": tree("r", { r: ["a"], a: ["b"], b: ["a"] }),
    };

    for (const [name, document] of Object.entries(cases)) {
        expect(readParentIds(document), name).toBe(invalid);

        expect(applyBatch({ document, batch: [], catalog }), name).toEqual({
            document,
            result: { ok: false, operation: 0, reason: invalid },
        });
    }
});

test("move and remove refuse a document that is not a tree", () => {
    const cyclic = tree("r", { r: ["a"], a: ["b"], b: ["a"] });

    for (const op of [
        { op: "move", id: "a", parent: "b", index: 0 },
        { op: "remove", id: "a" },
        { op: "update", id: "a", props: {} },
    ]) {
        const outcome = applyBatch({ document: cyclic, batch: [op], catalog });

        expect(outcome.document).toBe(cyclic);
        expect(outcome.result).toEqual({
            ok: false,
            operation: 0,
            reason: invalid,
        });
    }
});

test("a Node key must be a Node id and match its Node", () => {
    expect(readParentIds(tree("r", { r: [], "a b": [] }))).toBe(invalid);
    expect(readParentIds(tree("r", { r: ["_x"], _x: [] }))).toBe(invalid);
    expect(readParentIds(null as unknown as PageDocumentType)).toBe(invalid);
});

test("subtreeIds lists each Node once even when the Nodes loop", () => {
    const loop = tree("r", { r: ["a", "b"], a: ["b"], b: ["r", "a"] });

    expect(subtreeIds({ document: loop, id: "r" })).toEqual(["r", "a", "b"]);
    expect(subtreeIds({ document: loop, id: "missing" })).toEqual(["missing"]);
});

test("a deep tree is walked without recursion", () => {
    const nodes: Record<string, string[]> = { n0: ["n1"] };
    const depth = 255;

    for (let index = 1; index < depth; index += 1) {
        nodes[`n${index}`] = [`n${index + 1}`];
    }

    nodes[`n${depth}`] = [];

    const document = tree("n0", nodes);
    expect(readParentIds(document)).toBeInstanceOf(Map);
    expect(subtreeIds({ document, id: "n0" })).toHaveLength(depth + 1);

    const outcome = applyBatch({
        document,
        batch: [{ op: "remove", id: "n1" }],
        catalog,
    });

    expect(outcome.result.ok).toBe(true);
    expect(Object.keys(outcome.document.nodes)).toEqual(["n0"]);
});

test("a stored list with a hole is not a valid document", () => {
    const document = structuredClone(onePage()) as unknown as {
        nodes: Record<string, { props: Record<string, unknown> }>;
    };
    (document.nodes["n1"] as { props: Record<string, unknown> }).props["tags"] =
        sparse();

    expect(readParentIds(document as unknown as PageDocumentType)).toBe(
        invalid,
    );
});

test("a Node whose id is hidden from a listing is not copied as valid", () => {
    const node = { type: "S", props: {}, children: [] };
    Object.defineProperty(node, "id", { value: "r", enumerable: false });
    const document = {
        root: "r",
        nodes: { r: node },
    } as unknown as PageDocumentType;
    const history = createPageHistory(2);

    expect(
        applyBatch({ document, catalog: oneCatalog, batch: [] }).result,
    ).toMatchObject({
        ok: false,
        reason: invalid,
    });
    expect(undoBatch({ document, history }).result).toEqual({
        ok: false,
        reason: invalid,
    });
});

test("Props and style that are not plain objects are not valid", () => {
    for (const key of ["props", "style"]) {
        const document = structuredClone(onePage()) as unknown as {
            nodes: Record<string, Record<string, unknown>>;
        };
        (document.nodes["n1"] as Record<string, unknown>)[key] = new Map([
            ["bg", "c.a"],
        ]);

        expect(readParentIds(document as unknown as PageDocumentType)).toBe(
            invalid,
        );
    }
});

test("a document that cannot be copied is rejected, not thrown", () => {
    const document = {
        ...onePage(),
        nodes: { n1: { ...onePage().nodes["n1"], children: () => [] } },
    } as unknown as PageDocumentType;
    const history = createPageHistory(2);

    expect(
        applyBatch({ document, catalog: oneCatalog, batch: [] }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: invalid,
    });
    expect(undoBatch({ document, history }).result).toEqual({
        ok: false,
        reason: invalid,
    });
});

test("a Prop that is not JSON makes the document not valid", () => {
    const source = stack();
    const history = createPageHistory(3);

    /** A document whose root has `value` as the Prop `key`. */
    const make = (value: unknown, key = "label"): PageDocumentType =>
        ({
            ...source,
            nodes: {
                n1: { ...source.nodes["n1"], props: { [key]: value } },
            },
        }) as unknown as PageDocumentType;

    const loop: Record<string, unknown> = {};
    loop["self"] = loop;
    let deep: unknown = "end";
    for (let level = 0; level < 600; level += 1) deep = [deep];

    for (const bad of [
        () => 1,
        Number.NaN,
        undefined,
        new Date(0),
        loop,
        deep,
        1n,
    ]) {
        const document = make(bad);
        const batch = [{ op: "remove", id: "n1" }];

        expect(() => runBatch(document, batch)).not.toThrow();
        expect(runBatch(document, batch).result).toEqual({
            ok: false,
            operation: 0,
            reason: "the Page document is not valid",
        });

        for (const step of [undoBatch, redoBatch]) {
            const stepped = step({ document, history });
            expect(stepped.result.ok).toBe(false);
        }
    }

    const nullPrototype = Object.assign(Object.create(null), { a: 1 });
    const fine = make({
        list: [1, true, null, "s", { deep: [] }],
        plain: nullPrototype,
    });
    expect(runBatch(fine, [{ op: "remove", id: "n1" }]).result).toMatchObject({
        reason: "the root Node cannot be removed",
    });
});

test("a lastId that is not a safe integer from 0 is not valid", () => {
    for (const lastId of [-1, 1.5, "3", Number.NaN, 2 ** 53, null, undefined]) {
        const document = { ...stack(), lastId } as unknown as PageDocumentType;
        expect(readParentIds(document), String(lastId)).toBe("the Page document is not valid");
        expect(runBatch(document, [addStack]).result).toEqual({
            ok: false,
            operation: 0,
            reason: "the Page document is not valid",
        });
    }

    expect(readParentIds({ ...stack(), lastId: 0 })).toBeInstanceOf(Map);
});

test("the catalog check accepts lastId", () => {
    const document = runBatch(stack(), [addStack]).document;
    expect(document.lastId).toBe(2);
    expect(pageDocumentProblem({ document, catalog })).toBeUndefined();
});

test("a document with a key a Batch cannot make is not valid", () => {
    const loose = withChildren() as unknown as {
        zz?: unknown;
        nodes: Record<string, Record<string, unknown>>;
    };

    const first = structuredClone(loose);
    (first.nodes["a"] as Record<string, unknown>)["extra"] = () => 1;

    const second = structuredClone(loose);
    second.zz = () => 1;

    const third = structuredClone(loose);
    (third.nodes["a"] as Record<string, unknown>)["big"] = 1n;

    for (const document of [first, second, third]) {
        const source = document as unknown as PageDocumentType;
        expect(readParentIds(source)).toBe(invalid);

        const outcome = applyBatch({
            document: source,
            batch: [],
            catalog,
            history: createPageHistory(3),
            origin: "user",
        });

        expect(outcome.result).toEqual({
            ok: false,
            operation: 0,
            reason: invalid,
        });
        expect(outcome.document).toBe(source);

        for (const step of [undoBatch, redoBatch]) {
            const stepped = step({ document: source, history: undoing([]) });
            expect(stepped.result).toEqual({ ok: false, reason: invalid });
            expect(stepped.document).toBe(source);
        }
    }
});

test("a page is at most 256 levels deep", () => {
    const deep = chain(256);
    expect(readParentIds(deep)).toBeInstanceOf(Map);
    expect(readParentIds(chain(257))).toBe(invalid);
    expect(readParentIds(chain(20000))).toBe(invalid);

    const tooDeep = "a page cannot be more than 256 levels deep";

    const full = applyBatch({
        document: deep,
        batch: [{ op: "add", parent: "s255", index: 0, type: "Stack" }],
        catalog,
    });
    expect(full.result).toEqual({ ok: false, operation: 0, reason: tooDeep });

    const added = applyBatch({
        document: chain(255),
        batch: [
            { op: "add", parent: "s254", index: 0, type: "Stack", id: "ok" },
            { op: "add", parent: "ok", index: 0, type: "Stack", id: "no" },
        ],
        catalog,
    });
    expect(added.result).toEqual({ ok: false, operation: 1, reason: tooDeep });
});

test("a chain of 20000 Nodes is rejected, never a RangeError", () => {
    const document = chain(20000);
    const bottom = "s19999";

    for (const batch of [
        [{ op: "add", parent: bottom, index: 0, type: "Stack" }],
        [{ op: "move", id: bottom, parent: "s0", index: 0 }],
        [{ op: "remove", id: bottom }],
        [{ op: "update", id: bottom, props: {} }],
        [],
    ]) {
        const outcome = applyBatch({ document, batch, catalog });
        expect(outcome.result).toEqual({
            ok: false,
            operation: 0,
            reason: invalid,
        });
        expect(outcome.document).toBe(document);
    }

    for (const step of [undoBatch, redoBatch]) {
        const outcome = step({ document, history: undoing([]), catalog });
        expect(outcome.result).toEqual({ ok: false, reason: invalid });
    }

    expect(
        headingWarnings({
            document: document as unknown as MutableDocumentType,
            catalog,
        }),
    ).toEqual([]);
}, 30_000);

test("createPageDocument gives a PageError for a value it cannot copy", () => {
    const hostile = [
        { x: () => 1 },
        { x: Symbol("s") },
        { x: 1n },
        { x: new Date(0) },
        { x: new Map() },
        { x: Number.NaN },
    ];

    const open: PageCatalogType = {
        ...catalog,
        components: {
            ...catalog.components,
            Open: {
                name: "Open",
                pattern: "static",
                parts: [{}],
                schema: {
                    ...empty,
                    properties: { x: { type: "string" } },
                },
            },
        },
    };

    for (const props of hostile) {
        expect(() =>
            createPageDocument({ type: "Open", props, catalog: open }),
        ).toThrow(PageError);

        const loop: Record<string, unknown> = {};
        loop["self"] = loop;
        expect(() =>
            createPageDocument({
                type: "Open",
                props: { x: loop },
                catalog: open,
            }),
        ).toThrow(PageError);

        const outcome = applyBatch({
            document: createPageDocument({ type: "Open", catalog: open }),
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Open",
                    props,
                },
            ],
            catalog: {
                ...open,
                children: { Open: ["Open"] },
            },
        });

        expect(outcome.result.ok).toBe(false);
        expect(outcome.result).toMatchObject({ operation: 0 });
    }
});

test("Nodes that share a list or Props are still changed one at a time", () => {
    const children: string[] = [];
    const props = {};
    const document: PageDocumentType = {
        root: "r",
        nodes: {
            r: node("r", ["a", "b"]),
            a: { id: "a", type: "Stack", props, children },
            b: { id: "b", type: "Stack", props, children },
        },
    };
    const outcome = applyBatch({
        document,
        catalog,
        batch: [{ op: "add", parent: "a", index: 0, type: "Stack", id: "c" }],
    });

    expect(outcome.document.nodes["a"]?.children).toEqual(["c"]);
    expect(outcome.document.nodes["b"]?.children).toEqual([]);
});

test("a deep branch is measured whatever its place among its siblings", () => {
    const deep = chain(300);
    const root = deep.nodes["s0"] as MutableNodeType;

    for (const children of [
        ["x", ...root.children],
        [...root.children, "x"],
    ]) {
        const nodes = {
            ...deep.nodes,
            s0: { ...root, children },
            x: node("x"),
        };
        expect(readParentIds({ root: "s0", nodes })).toBe(invalid);
    }
});

test("a child id that is an inherited name is not in the document", () => {
    expect(readParentIds(tree("r", { r: ["constructor"] }))).toBe(invalid);
});

test("createPageDocument keeps no value of the caller", () => {
    const tags = ["a"];
    const document = createPageDocument({
        type: "S",
        catalog: oneCatalog,
        props: { tags },
    });
    tags.push("b");

    expect(document.nodes["n1"]?.props).toEqual({ tags: ["a"] });
});
