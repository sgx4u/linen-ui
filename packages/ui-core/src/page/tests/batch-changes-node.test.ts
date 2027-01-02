import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { createPageHistory, undoBatch } from "../history.js";
import { isSameValue } from "../json-values.js";
import { createPageDocument, type PageDocumentType } from "../page-document.js";
import {
    catalog,
    historyOf,
    stack,
    withChildren,
    oneCatalog,
    runBatch,
    styledCatalog,
    twoChildren,
} from "./fixtures.js";

/** The document an accepted `batch` makes from a new Stack root. */
function build(batch: unknown[]): PageDocumentType {
    const outcome = applyBatch({
        document: createPageDocument({ type: "Stack", catalog: styledCatalog }),
        catalog: styledCatalog,
        batch,
    });
    if (!outcome.result.ok) throw new Error(outcome.result.reason);
    return outcome.document;
}

/**
 * The outcome of an accepted `batch` recorded as a `user` step, with the
 * empty history it was given as `given`.
 */
function recorded(document: PageDocumentType, batch: unknown[]) {
    const history = createPageHistory(10);
    const outcome = applyBatch({
        document,
        catalog: styledCatalog,
        batch,
        history,
        origin: "user",
    });
    if (!outcome.result.ok) throw new Error(outcome.result.reason);
    return { ...outcome, result: outcome.result, given: history };
}

/**
 * A root with the Stacks `p` and `q`, and under `p` the Stack `x` with a
 * label and a color.
 */
const base = (): PageDocumentType =>
    build([
        { op: "add", parent: "n1", index: 0, type: "Stack", id: "p" },
        { op: "add", parent: "n1", index: 1, type: "Stack", id: "q" },
        {
            op: "add",
            parent: "p",
            index: 0,
            type: "Stack",
            id: "x",
            props: { label: "A" },
        },
        { op: "setStyle", id: "x", styles: { color: "color.red" } },
    ]);

test("a remove and re-add of a Node with another type is a change", () => {
    const document = base();
    const outcome = recorded(document, [
        { op: "remove", id: "x" },
        { op: "add", parent: "p", index: 0, type: "Other", id: "x" },
    ]);

    expect(outcome.document).not.toBe(document);
    expect(outcome.document.nodes["x"]?.type).toBe("Other");
    expect(outcome.result.changed).toEqual({ x: [] });
    expect(outcome.history?.undo.length).toBe(1);
});

test("a re-add that drops the style or the children is a change", () => {
    const document = base();
    const lost = recorded(document, [
        { op: "remove", id: "x" },
        {
            op: "add",
            parent: "p",
            index: 0,
            type: "Stack",
            id: "x",
            props: { label: "A" },
        },
    ]);

    expect(lost.document).not.toBe(document);
    expect(lost.result.changed).toEqual({ x: ["color"] });
    expect(lost.history?.undo.length).toBe(1);

    const withChild = build([
        { op: "add", parent: "n1", index: 0, type: "Stack", id: "a" },
        { op: "add", parent: "a", index: 0, type: "Stack", id: "c" },
    ]);
    const childless = recorded(withChild, [
        { op: "remove", id: "a" },
        { op: "add", parent: "n1", index: 0, type: "Stack", id: "a" },
    ]);

    expect(childless.document).not.toBe(withChild);
    expect(childless.result.changed).toEqual({ a: ["children"], c: [] });
});

test("a Node that was written and written back, then moved, is listed", () => {
    const document = base();
    const pure = recorded(document, [
        { op: "move", id: "x", parent: "q", index: 0 },
    ]);
    const mixed = recorded(document, [
        { op: "update", id: "x", props: { label: "B" } },
        { op: "update", id: "x", props: { label: "A" } },
        { op: "move", id: "x", parent: "q", index: 0 },
    ]);

    expect(pure.result.changed).toEqual({
        x: [],
        p: ["children"],
        q: ["children"],
    });
    expect(mixed.result.changed).toEqual(pure.result.changed);
});

test("a remove and re-add under another parent is listed", () => {
    const outcome = recorded(base(), [
        { op: "remove", id: "x" },
        {
            op: "add",
            parent: "q",
            index: 0,
            type: "Stack",
            id: "x",
            props: { label: "A" },
        },
        { op: "setStyle", id: "x", styles: { color: "color.red" } },
    ]);

    expect(outcome.result.changed).toEqual({
        x: [],
        p: ["children"],
        q: ["children"],
    });
});

test("a remove and an identical re-add is a no-op", () => {
    const document = base();
    const outcome = recorded(document, [
        { op: "remove", id: "x" },
        {
            op: "add",
            parent: "p",
            index: 0,
            type: "Stack",
            id: "x",
            props: { label: "A" },
        },
        { op: "setStyle", id: "x", styles: { color: "color.red" } },
    ]);

    expect(outcome.result.changed).toEqual({});
    expect(outcome.document).toBe(document);
    expect(outcome.history).toBe(outcome.given);
});

test("a mixed Batch lists the Node whose type changed", () => {
    const outcome = recorded(base(), [
        { op: "update", id: "q", props: { label: "Z" } },
        { op: "remove", id: "x" },
        { op: "add", parent: "p", index: 0, type: "Frame", id: "x" },
    ]);

    expect(outcome.result.changed).toEqual({ q: ["label"], x: [] });
});

test("two values are the same whatever the order of their keys", () => {
    expect(
        isSameValue({ a: 1, b: [1, { c: 2 }] }, { b: [1, { c: 2 }], a: 1 }),
    ).toBe(true);
    expect(isSameValue(null, {})).toBe(false);
    expect(isSameValue({}, null)).toBe(false);
    expect(isSameValue(null, null)).toBe(true);
    expect(isSameValue(1, "1")).toBe(false);
    expect(isSameValue({}, 1)).toBe(false);
    expect(isSameValue([], {})).toBe(false);
    expect(isSameValue({ a: 1 }, { b: 1 })).toBe(false);
    expect(isSameValue({ a: undefined }, { b: undefined })).toBe(false);
    expect(isSameValue({ a: 1 }, { a: 2 })).toBe(false);
    expect(isSameValue([1], [1, 2])).toBe(false);
});

test("a style change written back is no change and no undo step", () => {
    const history = createPageHistory(5);
    const first = applyBatch({
        document: stack(),
        batch: [{ op: "setStyle", id: "n1", styles: { color: "color.red" } }],
        catalog,
        history,
        origin: "user",
    });

    const undone = undoBatch({
        document: first.document,
        history: historyOf(first),
    });
    expect(undone.history.redo).toHaveLength(1);

    const outcome = applyBatch({
        document: undone.document,
        batch: [
            { op: "setStyle", id: "n1", styles: { gap: "color.red" } },
            { op: "setStyle", id: "n1", styles: { gap: null } },
        ],
        catalog,
        history: undone.history,
        origin: "user",
    });

    expect(outcome.result).toEqual({ ok: true, changed: {}, warnings: [] });
    expect(outcome.document).toBe(undone.document);
    expect(outcome.history).toBe(undone.history);
    expect(outcome.history?.redo).toHaveLength(1);
    expect(outcome.history?.undo).toHaveLength(0);
});

test("an update written back, or a move written back, is no change", () => {
    const made = applyBatch({
        document: withChildren(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Button",
                props: { label: "A" },
                id: "btn",
            },
        ],
        catalog,
        history: createPageHistory(5),
        origin: "user",
    });

    const back = applyBatch({
        document: made.document,
        batch: [
            { op: "update", id: "btn", props: { label: "B" } },
            { op: "update", id: "btn", props: { label: "A" } },
            { op: "move", id: "btn", parent: "a", index: 0 },
            { op: "move", id: "btn", parent: "n1", index: 2 },
        ],
        catalog,
        history: historyOf(made),
        origin: "user",
    });

    expect(back.result).toEqual({ ok: true, changed: {}, warnings: [] });
    expect(back.document).toBe(made.document);
    expect(back.history).toBe(historyOf(made));
});

test("changed lists only what differs after the whole Batch", () => {
    const made = applyBatch({
        document: withChildren(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Button",
                props: { label: "A" },
                id: "btn",
            },
        ],
        catalog,
    });

    const outcome = applyBatch({
        document: made.document,
        batch: [
            { op: "update", id: "btn", props: { label: "B" } },
            { op: "update", id: "btn", props: { label: "A" } },
            { op: "setStyle", id: "a", styles: { gap: "space.4" } },
            { op: "setStyle", id: "b", styles: { gap: "space.4" } },
            { op: "setStyle", id: "b", styles: { gap: null } },
            { op: "remove", id: "c" },
            {
                op: "add",
                parent: "a",
                index: 0,
                type: "Stack",
                id: "c",
            },
        ],
        catalog,
    });

    expect(outcome.result).toEqual({
        ok: true,
        changed: { a: ["gap"] },
        warnings: [],
    });
});

test("a moved Node is still listed, by its place", () => {
    const outcome = applyBatch({
        document: withChildren(),
        batch: [{ op: "move", id: "c", parent: "b", index: 0 }],
        catalog,
    });

    expect(outcome.result).toEqual({
        ok: true,
        changed: { c: [], a: ["children"], b: ["children"] },
        warnings: [],
    });

    const swapped = applyBatch({
        document: withChildren(),
        batch: [{ op: "move", id: "b", parent: "n1", index: 0 }],
        catalog,
    });

    expect(swapped.result).toEqual({
        ok: true,
        changed: { b: [], n1: ["children"] },
        warnings: [],
    });
});

test("a shift caused only by added or removed siblings is not a move", () => {
    const document = twoChildren();
    const solo = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [{ op: "add", parent: "n1", type: "S", index: 0, id: "z" }],
    });
    const noted = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [
            { op: "update", id: "q", props: { a: "t" } },
            { op: "update", id: "q", props: { a: null } },
            { op: "add", parent: "n1", type: "S", index: 0, id: "z" },
        ],
    });
    const removed = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [
            { op: "update", id: "q", props: { a: "t" } },
            { op: "update", id: "q", props: { a: null } },
            { op: "remove", id: "p" },
        ],
    });

    expect(solo.result.ok && solo.result.changed).toEqual({
        z: [],
        n1: ["children"],
    });
    expect(noted.result.ok && noted.result.changed).toEqual({
        z: [],
        n1: ["children"],
    });
    expect(removed.result.ok && removed.result.changed).toEqual({
        p: [],
        n1: ["children"],
    });
});

test("a sibling that an update left as it was has no entry when it shifts", () => {
    const document = build([
        { op: "add", parent: "n1", index: 0, type: "Stack", id: "a" },
        {
            op: "add",
            parent: "n1",
            index: 1,
            type: "Stack",
            id: "b",
            props: { label: "A" },
        },
    ]);

    const outcome = recorded(document, [
        { op: "update", id: "b", props: { label: "A" } },
        { op: "move", id: "a", parent: "n1", index: 1 },
    ]);

    expect(outcome.result.changed).toEqual({ a: [], n1: ["children"] });
});

test("changed names only what was written", () => {
    const style = runBatch(stack(), [
        { op: "setStyle", id: "n1", styles: { gap: null } },
    ]);
    expect(style.result).toEqual({ ok: true, changed: {}, warnings: [] });

    const gone = runBatch(stack(), [
        { op: "add", parent: "n1", index: 0, type: "Stack", id: "x" },
        { op: "remove", id: "x" },
    ]);
    expect(gone.result).toEqual({ ok: true, changed: {}, warnings: [] });

    const some = runBatch(stack(), [
        { op: "setStyle", id: "n1", styles: { gap: "space.4" } },
        { op: "setStyle", id: "n1", styles: { gap: "space.4", color: "c.x" } },
    ]);
    expect(some.result).toMatchObject({ changed: { n1: ["gap", "color"] } });
});
