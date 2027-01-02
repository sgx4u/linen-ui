import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import type { PageCatalogType } from "../page-catalog.js";
import type { PageDocumentType } from "../page-document.js";
import { catalog, withChildren, node, chain } from "./fixtures.js";

test("move keeps ids, rejects a cycle, and uses the index after removal", () => {
    const source = withChildren();
    const ids = Object.keys(source.nodes).sort();

    const sequence = [
        { op: "move", id: "c", parent: "n1", index: 2 },
        { op: "move", id: "a", parent: "n1", index: 2 },
        { op: "move", id: "b", parent: "a", index: 0 },
    ];

    let current = source;

    for (const operation of sequence) {
        const moved = applyBatch({
            document: current,
            batch: [operation],
            catalog,
        });

        expect(moved.result.ok).toBe(true);
        current = moved.document;

        expect(Object.keys(current.nodes).sort()).toEqual(ids);
        expect(JSON.parse(JSON.stringify(current))).toEqual(current);
    }

    expect(current.nodes["n1"]?.children).toEqual(["c", "a"]);
    expect(current.nodes["a"]?.children).toEqual(["b"]);

    const start = withChildren();
    const parents = ["n1", "a", "b", "c"];

    /** Whether `parent` is `id` or sits below it in `start`. */
    const contains = (id: string, parent: string): boolean => {
        if (id === parent) return true;

        const node = start.nodes[id];
        if (node === undefined) return false;

        return node.children.some((child) => contains(child, parent));
    };

    for (const id of ["a", "b", "c"] as const) {
        for (const parent of parents) {
            const host = start.nodes[parent];
            if (host === undefined) throw new Error("missing");

            const same = host.children.includes(id);
            const room = host.children.length - (same ? 1 : 0);

            for (let index = 0; index <= room; index += 1) {
                const moved = applyBatch({
                    document: start,
                    batch: [{ op: "move", id, parent, index }],
                    catalog,
                });
                if (contains(id, parent)) {
                    expect(moved.result).toMatchObject({
                        ok: false,
                        reason: "a Node cannot move into its own subtree",
                    });
                    expect(moved.document).toBe(start);
                } else {
                    expect(moved.result.ok).toBe(true);
                    expect(Object.keys(moved.document.nodes).sort()).toEqual(
                        ids,
                    );
                }
            }
        }
    }

    const ordered = applyBatch({
        document: start,
        batch: [{ op: "move", id: "a", parent: "n1", index: 1 }],
        catalog,
    });

    expect(ordered.document.nodes["n1"]?.children).toEqual(["b", "a"]);

    const front = applyBatch({
        document: start,
        batch: [{ op: "move", id: "b", parent: "n1", index: 0 }],
        catalog,
    });

    expect(front.document.nodes["n1"]?.children).toEqual(["b", "a"]);
    expect(front.document.nodes["a"]?.children).toEqual(["c"]);
});

test("move rejects a bad target before it changes the document", () => {
    const source = withChildren();

    const cases: { readonly batch: unknown[]; readonly reason: string }[] = [
        { batch: [{ op: "move" }], reason: "move needs a Node id" },
        {
            batch: [{ op: "move", id: "n1", parent: "a", index: 0 }],
            reason: "the root Node cannot be moved",
        },
        {
            batch: [{ op: "move", id: "gone", parent: "n1", index: 0 }],
            reason: 'Node "gone" was not found',
        },
        {
            batch: [{ op: "move", id: "a" }],
            reason: "move needs a parent Node id",
        },
        {
            batch: [{ op: "move", id: "a", parent: "gone", index: 0 }],
            reason: 'Node "gone" was not found',
        },
        {
            batch: [{ op: "move", id: "a", parent: "n1", index: 1.5 }],
            reason: "index must be a whole number from 0",
        },
        {
            batch: [{ op: "move", id: "a", parent: "n1", index: -1 }],
            reason: "index must be a whole number from 0",
        },
        {
            batch: [{ op: "move", id: "a", parent: "c", index: 0 }],
            reason: "a Node cannot move into its own subtree",
        },
        {
            batch: [{ op: "move", id: "a", parent: "n1", index: 3 }],
            reason: "index 3 is outside 0..1",
        },
        {
            batch: [{ op: "move", id: "a", parent: "b", index: 1 }],
            reason: "index 1 is outside 0..0",
        },
    ];

    for (const [index, item] of cases.entries()) {
        const target = source;

        const moved = applyBatch({
            document: target,
            batch: item.batch,
            catalog,
        });

        expect(moved.result, String(index)).toEqual({
            ok: false,
            operation: 0,
            reason: item.reason,
        });

        expect(moved.document).toBe(target);
    }

    const nested = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Button",
                id: "save",
                props: { label: "Save" },
            },
            {
                op: "add",
                parent: "n1",
                index: 3,
                type: "Button",
                id: "next",
                props: { label: "Next" },
            },
        ],
        catalog,
    });

    expect(
        applyBatch({
            document: nested.document,
            batch: [{ op: "move", id: "next", parent: "save", index: 0 }],
            catalog,
        }).result,
    ).toMatchObject({ reason: "interactive Nodes cannot be nested" });

    const root = source.nodes["n1"];
    if (root === undefined) throw new Error("missing root");

    const noted: PageDocumentType = {
        ...source,
        nodes: {
            ...source.nodes,
            note: { id: "note", type: "Note", props: {}, children: [] },
            n1: { ...root, children: ["note", ...root.children] },
        },
    };

    expect(
        applyBatch({
            document: noted,
            batch: [{ op: "move", id: "note", parent: "a", index: 0 }],
            catalog,
        }).result,
    ).toMatchObject({ reason: "Stack cannot contain Note" });

    const ghost: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { id: "n1", type: "Stack", props: {}, children: ["g", "save"] },
            g: { id: "g", type: "Ghost", props: {}, children: [] },
            save: {
                id: "save",
                type: "Button",
                props: { label: "Save" },
                children: [],
            },
        },
    };

    expect(
        applyBatch({
            document: ghost,
            batch: [{ op: "move", id: "g", parent: "save", index: 0 }],
            catalog,
        }).result,
    ).toMatchObject({ reason: 'Component "Ghost" is not defined' });

    const host: PageDocumentType = {
        root: "g",
        nodes: {
            g: { id: "g", type: "Ghost", props: {}, children: ["hold"] },
            hold: { id: "hold", type: "Stack", props: {}, children: ["save"] },
            save: {
                id: "save",
                type: "Button",
                props: { label: "Save" },
                children: [],
            },
        },
    };

    expect(
        applyBatch({
            document: host,
            batch: [{ op: "move", id: "save", parent: "g", index: 0 }],
            catalog,
        }).result,
    ).toMatchObject({ reason: 'Component "Ghost" is not defined' });

    const loose = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Button",
                id: "save",
                props: { label: "Save" },
            },
        ],
        catalog,
    });

    const framed: PageCatalogType = {
        components: catalog.components,
        children: {
            Stack: catalog.children["Stack"] ?? [],
            Button: ["Button"],
        },
    };

    const page: PageDocumentType = {
        ...loose.document,
        nodes: {
            ...loose.document.nodes,
            frame: { id: "frame", type: "Frame", props: {}, children: [] },
            n1: {
                id: "n1",
                type: "Stack",
                props: {},
                children: [
                    "frame",
                    ...(loose.document.nodes["n1"]?.children ?? []),
                ],
            },
        },
    };

    expect(
        applyBatch({
            document: page,
            batch: [{ op: "move", id: "save", parent: "frame", index: 0 }],
            catalog: framed as PageCatalogType,
        }).result,
    ).toMatchObject({ reason: "Frame cannot contain Button" });
});

test("a move into the own subtree is refused through the parent chain", () => {
    const source = withChildren();

    const outcome = applyBatch({
        document: source,
        batch: [
            { op: "move", id: "b", parent: "a", index: 0 },
            { op: "move", id: "a", parent: "b", index: 0 },
        ],
        catalog,
    });

    expect(outcome.result).toEqual({
        ok: false,
        operation: 1,
        reason: "a Node cannot move into its own subtree",
    });

    const chain = applyBatch({
        document: source,
        batch: [
            { op: "move", id: "b", parent: "c", index: 0 },
            { op: "move", id: "a", parent: "c", index: 0 },
        ],
        catalog,
    });

    expect(chain.result).toEqual({
        ok: false,
        operation: 1,
        reason: "a Node cannot move into its own subtree",
    });
});

test("a move that would pass the depth limit is rejected with its index", () => {
    const document = chain(255);
    const nodes = document.nodes as Record<string, ReturnType<typeof node>>;
    (nodes["s0"] as { children: string[] }).children.push("x");
    nodes["x"] = node("x", ["y"]);
    nodes["y"] = node("y");

    const tooDeep = "a page cannot be more than 256 levels deep";

    expect(
        applyBatch({
            document,
            batch: [{ op: "move", id: "x", parent: "s254", index: 0 }],
            catalog,
        }).result,
    ).toEqual({ ok: false, operation: 0, reason: tooDeep });

    const moved = applyBatch({
        document,
        batch: [
            { op: "move", id: "y", parent: "s254", index: 0 },
            { op: "move", id: "s254", parent: "s253", index: 0 },
        ],
        catalog,
    });
    expect(moved.result.ok).toBe(true);
});
