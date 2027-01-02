import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import {
    createPageHistory,
    redoBatch,
    undoBatch,
    type PageHistoryType,
} from "../history.js";
import { defaultIdGenerator, isNodeId } from "../node-ids.js";
import {
    createPageDocument,
    type MutableDocumentType,
    type PageDocumentType,
} from "../page-document.js";
import {
    catalog,
    stack,
    mixedCatalog,
    addStack,
    runBatch,
} from "./fixtures.js";

/** The default generator for a document of these ids and this `lastId`. */
function generator(ids: readonly string[], lastId = 0): () => string {
    const target: MutableDocumentType = { root: "", nodes: {} };
    const nodes = Object.fromEntries(
        ids.map((id) => [id, { id, type: "Stack", props: {}, children: [] }]),
    );

    return defaultIdGenerator({ before: { root: "", nodes, lastId }, target });
}

test("ids past 15 digits do not stop the generator", () => {
    const next = generator(["n9007199254740991", "n9007199254740992"]);

    expect(next()).toBe("n1");
    expect(next()).toBe("n2");
});

test("one id at the safe limit does not reject two default adds", () => {
    const document = applyBatch({
        document: createPageDocument({ type: "Stack", catalog }),
        catalog,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Stack",
                id: "n9007199254740991",
            },
        ],
    }).document;
    const outcome = applyBatch({
        document,
        catalog,
        batch: [
            { op: "add", parent: "n1", index: 0, type: "Stack" },
            { op: "add", parent: "n1", index: 0, type: "Stack" },
        ],
    });

    expect(outcome.result.ok).toBe(true);
    expect(Object.keys(outcome.document.nodes)).toContain("n2");
    expect(Object.keys(outcome.document.nodes)).toContain("n3");
});

test("it counts on from the highest short number and fails past 15 digits", () => {
    expect(generator(["n7", "n08", "x"])()).toBe("n9");

    const full = generator(["n7", "n999999999999999"]);
    expect(full()).toBe("");
    expect(full()).toBe("");

    const next = generator([], 999999999999998);
    expect(next()).toBe("n999999999999999");
    expect(next()).toBe("");

    expect(generator([], 2 ** 53 - 1)()).toBe("");
});

test("createPageDocument records the number it used", () => {
    expect(stack().lastId).toBe(1);
    expect(stack().root).toBe("n1");
});

test("a caller's generator sets no lastId", () => {
    const document = createPageDocument({
        type: "Stack",
        catalog,
        generateId: () => "root",
    });
    expect(Object.hasOwn(document, "lastId")).toBe(false);

    const added = runBatch(document, [{ ...addStack, parent: "root" }]);
    expect(added.result.ok).toBe(true);
});

test("a caller's generator and explicit ids leave lastId alone", () => {
    const base = stack();
    let count = 0;
    const own = applyBatch({
        document: base,
        catalog,
        batch: [{ ...addStack }],
        generateId: () => `k${(count += 1)}`,
    });
    expect(own.document.lastId).toBe(1);
    expect(Object.keys(own.document.nodes)).toContain("k1");

    const explicit = runBatch(base, [{ ...addStack, id: "n9" }]);
    expect(explicit.document.lastId).toBe(1);

    const next = runBatch(explicit.document, [{ ...addStack }]);
    expect(Object.keys(next.document.nodes)).toContain("n10");
    expect(next.document.lastId).toBe(10);
});

test("a removed highest Node's id is not given out again", () => {
    const one = runBatch(stack(), [addStack]);
    expect(Object.keys(one.document.nodes)).toContain("n2");
    const removed = runBatch(one.document, [{ op: "remove", id: "n2" }]);
    expect(removed.document.lastId).toBe(2);

    const again = runBatch(removed.document, [addStack]);
    expect(Object.keys(again.document.nodes)).toContain("n3");
    expect(Object.keys(again.document.nodes)).not.toContain("n2");
});

test("a removed highest Node's id is not reused in the same Batch", () => {
    const one = runBatch(stack(), [addStack]);
    const outcome = runBatch(one.document, [
        { op: "remove", id: "n2" },
        addStack,
    ]);
    expect(Object.keys(outcome.document.nodes).sort()).toEqual(["n1", "n3"]);
    expect(outcome.document.lastId).toBe(3);
});

test("add, undo, add gives a fresh id and redo restores the first", () => {
    const history = createPageHistory(10);
    const first = runBatch(stack(), [addStack], history);
    expect(first.document.lastId).toBe(2);

    const undone = undoBatch({
        document: first.document,
        history: first.history as PageHistoryType,
    });
    expect(Object.keys(undone.document.nodes)).toEqual(["n1"]);
    expect(undone.document.lastId).toBe(2);

    const redone = redoBatch({
        document: undone.document,
        history: undone.history,
    });
    expect(redone.document).toEqual(first.document);
    expect(redone.document.lastId).toBe(2);

    const back = undoBatch({
        document: redone.document,
        history: redone.history,
    });
    const second = runBatch(back.document, [addStack], back.history);
    expect(Object.keys(second.document.nodes)).toContain("n3");
    expect(Object.keys(second.document.nodes)).not.toContain("n2");
    expect(second.document.lastId).toBe(3);
});

test("redo of an earlier add keeps the later lastId", () => {
    const history = createPageHistory(10);
    const first = runBatch(stack(), [addStack], history);
    const undone = undoBatch({
        document: first.document,
        history: first.history as PageHistoryType,
    });
    const redone = redoBatch({
        document: { ...undone.document, lastId: 7 },
        history: undone.history,
    });
    expect(Object.keys(redone.document.nodes)).toContain("n2");
    expect(redone.document.lastId).toBe(7);
});

test("a lastId above every id in the document is honoured", () => {
    const document = { ...stack(), lastId: 40 };
    const outcome = runBatch(document, [addStack]);
    expect(Object.keys(outcome.document.nodes)).toContain("n41");
    expect(outcome.document.lastId).toBe(41);
});

test("a document without lastId gets it with the first default id", () => {
    const { root, nodes } = stack();
    const old: PageDocumentType = { root, nodes };
    const outcome = runBatch(old, [addStack]);
    expect(outcome.document.lastId).toBe(2);
});

test("a Batch of explicit ids only does not add lastId", () => {
    const { root, nodes } = stack();
    const outcome = runBatch({ root, nodes }, [{ ...addStack, id: "a" }]);
    expect(Object.hasOwn(outcome.document, "lastId")).toBe(false);
});

test("the generator fails cleanly past 15 digits", () => {
    const document = { ...stack(), lastId: 999999999999999 };
    const outcome = runBatch(document, [addStack]);
    expect(outcome.result).toEqual({
        ok: false,
        operation: 0,
        reason: "the id generator did not return a new Node id",
    });
    expect(outcome.document).toBe(document);
});

test("a no-op Batch and a rejected Batch return the same object", () => {
    const base = runBatch(stack(), [addStack]).document;

    const noop = runBatch(base, [addStack, { op: "remove", id: "n3" }]);
    expect(noop.result.ok).toBe(true);
    expect(noop.document).toBe(base);
    expect(noop.document.lastId).toBe(2);

    const rejected = runBatch(base, [addStack, { op: "remove", id: "zzz" }]);
    expect(rejected.result.ok).toBe(false);
    expect(rejected.document).toBe(base);
});

test("the default id generator skips ids that are not n numbers", () => {
    const source = createPageDocument({
        type: "Stack",
        catalog: mixedCatalog(),
        generateId: () => "root",
    });

    const seeded = applyBatch({
        document: source,
        batch: [
            { op: "add", parent: "root", index: 0, type: "Stack", id: "n3" },
        ],
        catalog: mixedCatalog(),
    });

    const outcome = applyBatch({
        document: seeded.document,
        batch: [{ op: "add", parent: "root", index: 1, type: "Stack" }],
        catalog: mixedCatalog(),
    });

    expect(outcome.result.ok).toBe(true);
    expect(outcome.document.nodes["n4"]?.type).toBe("Stack");
});

test("the default id generator counts n ids already in the document", () => {
    const page = createPageDocument({ type: "Stack", catalog });

    expect(page).toEqual({
        root: "n1",
        nodes: {
            n1: { id: "n1", type: "Stack", props: {}, children: [] },
        },
        lastId: 1,
    });

    expect(JSON.parse(JSON.stringify(page))).toEqual(page);
});

test("an unknown Component or a bad id generator is rejected", () => {
    expect(() => createPageDocument({ type: "Missing", catalog })).toThrow('Component "Missing" is not defined');
    expect(() =>
        createPageDocument({
            type: "Stack",
            catalog,
            generateId: () => "n1 n2",
        }),
    ).toThrow("the id generator did not return a new Node id");
    expect(() =>
        createPageDocument({
            type: "Stack",
            catalog,
            generateId: () => {
                throw new Error("no ids left");
            },
        }),
    ).toThrow(new Error("no ids left"));
});

test("the default generator never gives an id the document holds", () => {
    const outcome = applyBatch({
        document: stack(),
        catalog,
        batch: [
            { op: "add", parent: "n1", index: 0, type: "Stack", id: "n2" },
            { op: "add", parent: "n1", index: 0, type: "Stack", id: "n3" },
            { op: "add", parent: "n1", index: 0, type: "Stack" },
        ],
    });

    expect(outcome.document.nodes["n1"]?.children).toEqual(["n4", "n3", "n2"]);
    expect(outcome.document.lastId).toBe(4);
});

test("a Node id is at most 64 characters", () => {
    expect(isNodeId("a".repeat(64))).toBe(true);
    expect(isNodeId("a".repeat(65))).toBe(false);
    // A list of one id reads as that id when it is turned into text.
    expect(isNodeId(["a"])).toBe(false);

    const long = "a".repeat(65);
    const outcome = applyBatch({
        document: stack(),
        batch: [{ op: "add", parent: "n1", index: 0, type: "Stack", id: long }],
        catalog,
    });

    expect(outcome.result).toEqual({
        ok: false,
        operation: 0,
        reason: `Node id "${long}" is not allowed`,
    });

    const document: PageDocumentType = {
        root: long,
        nodes: { [long]: { id: long, type: "Stack", props: {}, children: [] } },
    };

    expect(applyBatch({ document, batch: [], catalog }).result).toEqual({
        ok: false,
        operation: 0,
        reason: "the Page document is not valid",
    });
});

test("the id counter is not read when no Node needs an id", () => {
    let calls = 0;

    const outcome = applyBatch({
        document: stack(),
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
        generateId: () => {
            calls += 1;
            return "x";
        },
    });

    expect(outcome.result.ok).toBe(true);
    expect(calls).toBe(0);
});

test("a generator is asked once more than there are Nodes, then given up", () => {
    /** Whether an add to a page of two Nodes gets an id from `ids`, the last one repeated, and the calls made. */
    const adding = (ids: readonly string[]) => {
        let calls = 0;
        const outcome = applyBatch({
            document: runBatch(stack(), [{ ...addStack, id: "a" }]).document,
            catalog,
            batch: [addStack],
            generateId: () => ids[Math.min((calls += 1), ids.length) - 1] ?? "",
        });
        return [outcome.result.ok, calls];
    };

    expect(adding(["n1", "a", "k"])).toEqual([true, 3]);
    expect(adding(["n1"])).toEqual([false, 3]);
});
