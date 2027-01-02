import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { createPageHistory, undoBatch, redoBatch } from "../history.js";
import { applyJsonPatch, isBatchPath } from "../json-patch.js";
import type { OperationType } from "../operations.js";
import type { PageComponentType } from "../page-catalog.js";
import type {
    MutableDocumentType,
    PageDocumentType,
} from "../page-document.js";
import {
    catalog,
    historyOf,
    withChildren,
    entry,
    undoing,
    buttons,
} from "./fixtures.js";

/** Two Nodes where `n2` lists itself as a child, which is a cycle. */
function document(): MutableDocumentType {
    return {
        root: "n1",
        nodes: {
            n1: { id: "n1", type: "Stack", props: {}, children: ["n2"] },
            n2: {
                id: "n2",
                type: "Stack",
                props: { label: "Save" },
                children: ["n2"],
            },
        },
    };
}

test("JSON Patch escapes, inserts, and replaces", () => {
    const page = document();

    applyJsonPatch({
        target: page,
        patches: [
            {
                op: "add",
                path: "/nodes/a~1b",
                value: { id: "a/b", type: "Stack", props: {}, children: [] },
            },
            {
                op: "add",
                path: "/nodes/a~0b",
                value: { id: "a~b", type: "Stack", props: {}, children: [] },
            },
            { op: "add", path: "/nodes/n1/children/1", value: "a/b" },
            { op: "replace", path: "/nodes/n2/props/label", value: "Next" },
            { op: "replace", path: "/nodes/n1/children/0", value: "a~b" },
            { op: "remove", path: "/nodes/n1/children/1" },
        ],
    });

    expect(page.nodes["a/b"]?.id).toBe("a/b");
    expect(page.nodes["a~b"]?.id).toBe("a~b");
    expect(page.nodes["n1"]?.children).toEqual(["a~b"]);
    expect(page.nodes["n2"]?.props["label"]).toBe("Next");
});

test("a JSON Patch path that is not in the document throws", () => {
    const page = document();

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "add", path: "nodes/n1", value: 1 }],
        }),
    ).toThrow('JSON Patch path "nodes/n1" does not exist.');

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [
                { op: "replace", path: "/nodes/n2/props/missing", value: 1 },
            ],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "remove", path: "/missing" }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "remove", path: "" }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "add", path: "/nodes/n1/children/01", value: "x" }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "remove", path: "/nodes/n1/children/9" }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "add", path: "/nodes/n1/missing/0", value: 1 }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "remove", path: "/nodes/n2/props/label/extra" }],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [
                { op: "remove", path: "/nodes/n2/props/label/extra/more" },
            ],
        }),
    ).toThrow("does not exist");

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "remove", path: "/nodes/n1/children/9/extra" }],
        }),
    ).toThrow("does not exist");

    applyJsonPatch({
        target: page,
        patches: [
            { op: "add", path: "/nodes/n1/children/0", value: { name: "x" } },
        ],
    });

    applyJsonPatch({
        target: page,
        patches: [
            { op: "replace", path: "/nodes/n1/children/0/name", value: "y" },
        ],
    });

    expect(page.nodes["n1"]?.children[0]).toEqual({ name: "y" });
});

test("the - array token is not a JSON Patch index here", () => {
    const page = document();

    expect(() =>
        applyJsonPatch({
            target: page,
            patches: [{ op: "add", path: "/nodes/n1/children/-", value: "x" }],
        }),
    ).toThrow("does not exist");
});

/**
 * The patches and inverses a recorded Batch keeps, after checking that undo
 * gives the document back.
 */
function recorded(
    page: PageDocumentType,
    batch: readonly OperationType[],
    definitions = catalog,
) {
    const outcome = applyBatch({
        document: page,
        batch,
        catalog: definitions,
        history: createPageHistory(1),
        origin: "user",
    });
    const history = historyOf(outcome);

    expect(undoBatch({ document: outcome.document, history }).document).toEqual(
        page,
    );
    return history.undo[0];
}

test("a remove deletes the place in the parent, then every Node below", () => {
    const page = withChildren();
    const kept = recorded(page, [{ op: "remove", id: "a" }]);

    expect(kept?.forward).toEqual([
        { op: "remove", path: "/nodes/n1/children/0" },
        { op: "remove", path: "/nodes/a" },
        { op: "remove", path: "/nodes/c" },
    ]);
    expect(kept?.inverse).toEqual([
        { op: "add", path: "/nodes/c", value: page.nodes["c"] },
        { op: "add", path: "/nodes/a", value: page.nodes["a"] },
        { op: "add", path: "/nodes/n1/children/0", value: "a" },
    ]);
});

test("a move is a remove and an add of the id", () => {
    const kept = recorded(withChildren(), [
        { op: "move", id: "b", parent: "a", index: 1 },
    ]);

    expect(kept?.forward).toEqual([
        { op: "remove", path: "/nodes/n1/children/1" },
        { op: "add", path: "/nodes/a/children/1", value: "b" },
    ]);
    expect(kept?.inverse).toEqual([
        { op: "remove", path: "/nodes/a/children/1" },
        { op: "add", path: "/nodes/n1/children/1", value: "b" },
    ]);
});

test("an update writes one patch for each Prop, with its key escaped", () => {
    const text = { type: "string" } as const;
    const component = {
        ...(catalog.components["Stack"] as PageComponentType),
        name: "Card",
    };
    const definitions = {
        ...catalog,
        components: {
            Card: {
                ...component,
                schema: {
                    ...component.schema,
                    properties: { "a/b": text, "c~1d": text, e: text },
                },
            },
        },
    };
    const page = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Card",
                props: { "c~1d": "old", e: "gone" },
                children: [],
            },
        },
    };
    const kept = recorded(
        page,
        [
            {
                op: "update",
                id: "n1",
                props: { "a/b": "new", "c~1d": "next", e: null },
            },
        ],
        definitions,
    );

    expect(kept?.forward).toEqual([
        { op: "add", path: "/nodes/n1/props/a~1b", value: "new" },
        { op: "replace", path: "/nodes/n1/props/c~01d", value: "next" },
        { op: "remove", path: "/nodes/n1/props/e" },
    ]);
    expect(kept?.inverse).toEqual([
        { op: "add", path: "/nodes/n1/props/e", value: "gone" },
        { op: "replace", path: "/nodes/n1/props/c~01d", value: "old" },
        { op: "remove", path: "/nodes/n1/props/a~1b" },
    ]);
});

test("a patch path a Batch cannot produce is a history that is not valid", () => {
    const document = buttons();
    const reason = "the history is not valid";

    const paths = [
        { op: "replace", path: "/root", value: "b" },
        { op: "replace", path: "/nodes/b/type", value: "Nope" },
        { op: "replace", path: "/nodes/b/id", value: "x" },
        { op: "add", path: "/zz", value: 1 },
        { op: "replace", path: "/nodes/n1/props", value: {} },
        { op: "remove", path: "no-slash" },
    ];

    for (const patch of paths) {
        for (const history of [
            undoing([patch]),
            {
                limit: 5,
                undo: [],
                redo: [entry({ forward: [patch] })],
            },
        ]) {
            const step = history.undo.length > 0 ? undoBatch : redoBatch;
            const outcome = step({ document, history, catalog });

            expect(outcome.result, patch.path).toEqual({ ok: false, reason });
            expect(outcome.document).toBe(document);
        }
    }
});

test("every path a Batch writes is a path history allows", () => {
    for (const path of [
        "/nodes/a",
        "/nodes/a/props/label",
        "/nodes/a/props/a~1b",
        "/nodes/a/style",
        "/nodes/a/children/0",
    ]) {
        expect(isBatchPath(path), path).toBe(true);
    }

    for (const path of [
        "",
        "/",
        "/nodes",
        "/nodes/",
        "/nodes/a/",
        "/nodes/a/type",
        "/nodes/a/id",
        "/nodes/a/props",
        "/nodes/a/children",
        "/nodes/a/props/x/y",
        "/nodes/a/style/gap",
        "/nodes/bad id",
        `/nodes/${"a".repeat(65)}`,
        "/root",
        "/other/a",
        "xnodes/a/props/b",
        "/nodes/a/id/x",
    ]) {
        expect(isBatchPath(path), path).toBe(false);
    }
});

test("an Operation that changes nothing writes no patch", () => {
    const kept = recorded(withChildren(), [
        { op: "move", id: "a", parent: "n1", index: 0 },
        { op: "setStyle", id: "a", styles: { gap: null } },
        { op: "remove", id: "b" },
    ]);

    expect(kept?.forward).toEqual([
        { op: "remove", path: "/nodes/n1/children/1" },
        { op: "remove", path: "/nodes/b" },
    ]);
});
