import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import type { PageCatalogType } from "../page-catalog.js";
import type { PageDocumentType } from "../page-document.js";
import { node, catalog, stack } from "./fixtures.js";

const frameCatalog: PageCatalogType = {
    ...catalog,
    children: {
        ...catalog.children,
        Button: ["Button", "Frame"],
        Frame: ["Button", "Frame"],
    },
};

const nestedMessage = "interactive Nodes cannot be nested";

/** Applies `batch`, of any type, to `document` with the test Catalog. */
function runFrames(document: PageDocumentType, batch: unknown) {
    return applyBatch({ document, batch, catalog: frameCatalog });
}

/**
 * A root holding the Frame `f`, which holds the Button `x`, and the Button
 * `b`.
 */
function built(): PageDocumentType {
    const added = runFrames(stack(), [
        { op: "add", parent: "n1", index: 0, type: "Frame", id: "f" },
        {
            op: "add",
            parent: "f",
            index: 0,
            type: "Button",
            id: "x",
            props: { label: "X" },
        },
        {
            op: "add",
            parent: "n1",
            index: 1,
            type: "Button",
            id: "b",
            props: { label: "B" },
        },
    ]);
    expect(added.result.ok).toBe(true);
    return added.document;
}

test("a Button below a Frame below a Button is rejected on add", () => {
    const outcome = runFrames(built(), [
        { op: "add", parent: "b", index: 0, type: "Frame", id: "g" },
        {
            op: "add",
            parent: "g",
            index: 0,
            type: "Button",
            props: { label: "Deep" },
        },
    ]);

    expect(outcome.result).toEqual({
        ok: false,
        operation: 1,
        reason: nestedMessage,
    });
});

test("moving a Frame that holds a Button into a Button is rejected", () => {
    const document = built();
    const outcome = runFrames(document, [
        { op: "move", id: "f", parent: "b", index: 0 },
    ]);

    expect(outcome.result).toEqual({
        ok: false,
        operation: 0,
        reason: nestedMessage,
    });
    expect(outcome.document).toBe(document);

    const same = runFrames(document, [
        { op: "move", id: "f", parent: "n1", index: 1 },
    ]);
    expect(same.result.ok).toBe(true);
});

test("ancestors and moved Nodes outside the catalog are skipped", () => {
    const document = built();
    const ghost: PageDocumentType = {
        ...document,
        nodes: {
            ...document.nodes,
            n1: { ...(document.nodes["n1"] as object), type: "Ghost" } as never,
            x: { ...(document.nodes["x"] as object), type: "Ghost" } as never,
        },
    };

    const added = runFrames(ghost, [
        { op: "add", parent: "f", index: 1, type: "Frame" },
    ]);
    expect(added.result.ok).toBe(true);

    const moved = runFrames(ghost, [
        { op: "move", id: "f", parent: "b", index: 0 },
    ]);
    expect(moved.result.ok).toBe(true);
});

/** A stored root `r` over the Frame `f` and these other Nodes. */
function stored(
    children: readonly string[],
    nodes: PageDocumentType["nodes"],
): PageDocumentType {
    return {
        root: "r",
        nodes: { r: node("r", [...children]), ...nodes },
    };
}

test("a Node is reordered where it is, also when its place breaks a rule", () => {
    const document = stored(["b", "x"], {
        b: { ...node("b"), type: "Note" },
        x: node("x"),
    });

    expect(
        applyBatch({
            document,
            catalog,
            batch: [{ op: "move", id: "b", parent: "r", index: 1 }],
        }).result,
    ).toMatchObject({ ok: true });
});

test("an unknown Component in a moved Frame does not hide the Button after it", () => {
    const button = { props: { label: "Go" }, type: "Button" };
    const document = stored(["f", "b"], {
        f: { ...node("f", ["u", "x"]), type: "Frame" },
        u: { ...node("u"), type: "Unknown" },
        x: { ...node("x"), ...button },
        b: { ...node("b"), ...button },
    });

    expect(
        applyBatch({
            document,
            catalog: frameCatalog,
            batch: [{ op: "move", id: "f", parent: "b", index: 0 }],
        }).result,
    ).toEqual({ ok: false, operation: 0, reason: nestedMessage });
});
