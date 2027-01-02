import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import type { PageDocumentType } from "../page-document.js";
import { catalog, stack } from "./fixtures.js";

const keys = ["constructor", "toString", "hasOwnProperty", "__proto__"];

/** Applies `batch`, expects the given document back and returns the result. */
function reject(document: PageDocumentType, batch: unknown[], c = catalog) {
    const outcome = applyBatch({ document, batch, catalog: c });
    expect(outcome.document).toBe(document);
    return outcome.result;
}

test("an inherited name is never a parent, a Node, or a Component", () => {
    const source = stack();

    for (const key of keys) {
        expect(
            reject(source, [
                { op: "add", parent: key, index: 0, type: "Stack" },
            ]),
            key,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `Node "${key}" was not found`,
        });

        expect(
            reject(source, [{ op: "add", parent: "n1", index: 0, type: key }]),
            key,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `Component "${key}" is not defined`,
        });

        for (const op of ["update", "remove", "move", "setStyle"]) {
            expect(
                reject(source, [
                    {
                        op,
                        id: key,
                        parent: "n1",
                        index: 0,
                        props: { x: 1 },
                        styles: { gap: "space.4" },
                    },
                ]),
                `${op} ${key}`,
            ).toEqual({
                ok: false,
                operation: 0,
                reason: `Node "${key}" was not found`,
            });
        }

        expect(
            reject(source, [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Stack",
                    props: { [key]: 1 },
                },
            ]),
            key,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `Stack.${key} is not a Prop`,
        });
    }
});

test("a Prop or style key that is an inherited name is not a key", () => {
    const added = applyBatch({
        document: stack(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                id: "go",
                props: { label: "Go" },
            },
        ],
        catalog,
    });

    for (const key of keys) {
        expect(
            reject(added.document, [
                { op: "update", id: "go", props: { [key]: "x" } },
            ]),
            key,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `Button.${key} is not a Prop`,
        });

        expect(
            reject(stack(), [
                { op: "setStyle", id: "n1", styles: { [key]: "space.4" } },
            ]),
            key,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `Stack.${key} is not a style key`,
        });
    }
});

test("a Node can be named like an Object method and still works", () => {
    const names = ["constructor", "toString"];

    const added = applyBatch({
        document: stack(),
        batch: names.map((id, index) => ({
            op: "add",
            parent: "n1",
            index,
            type: "Stack",
            id,
        })),
        catalog,
    });

    expect(added.result).toEqual({
        ok: true,
        changed: { constructor: [], toString: [], n1: ["children"] },
        warnings: [],
    });

    const next = applyBatch({
        document: added.document,
        batch: [
            {
                op: "add",
                parent: "constructor",
                index: 0,
                type: "Button",
                id: "b",
                props: { label: "Ok" },
            },
            { op: "move", id: "b", parent: "toString", index: 0 },
            { op: "setStyle", id: "toString", styles: { gap: "space.4" } },
            { op: "update", id: "b", props: { label: "Next" } },
            { op: "remove", id: "constructor" },
        ],
        catalog,
    });

    expect(next.result.ok).toBe(true);
    expect(Object.keys(next.document.nodes).sort()).toEqual([
        "b",
        "n1",
        "toString",
    ]);
    expect(next.document.nodes["toString"]?.children).toEqual(["b"]);
});

test("a stored document keyed by an inherited name is read as it is", () => {
    const hostile = JSON.parse('{"root":"n1","nodes":{"n1":{"id":"n1","type":"Stack","props":{},"children":[]},"__proto__":{"id":"__proto__","type":"Stack","props":{},"children":[]}}}') as PageDocumentType;

    expect(
        applyBatch({ document: hostile, batch: [], catalog }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "the Page document is not valid",
    });
});
