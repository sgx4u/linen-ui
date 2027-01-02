import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import {
    createPageHistory,
    redoBatch,
    undoBatch,
    type HistoryEntryType,
    type PageHistoryType,
} from "../history.js";
import type { JsonPatchType } from "../json-patch.js";
import type { PageCatalogType, PageComponentType } from "../page-catalog.js";
import { PageError, type PageDocumentType } from "../page-document.js";
import {
    onePage,
    oneCatalog,
    catalog,
    historyOf,
    stack,
    withChildren,
    entry,
    undoing,
    runBatch,
    buttons,
    nodeOf,
    outdated,
    schema,
} from "./fixtures.js";

test("undo and redo restore every Batch, keep Origin, and drop redo", () => {
    const history = createPageHistory(10);
    const start = stack();

    const steps = [
        [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                id: "save",
                props: { label: "Save" },
            },
        ],
        [{ op: "update", id: "save", props: { label: "Next" } }],
        [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        [{ op: "add", parent: "n1", index: 0, type: "Stack", id: "box" }],
        [{ op: "move", id: "save", parent: "box", index: 0 }],
        [{ op: "remove", id: "box" }],
    ];

    const snapshots = [start];
    let document = start;
    let recorded = history;

    for (const [index, batch] of steps.entries()) {
        const outcome = applyBatch({
            document: document,
            batch: batch,
            catalog,
            history: recorded,
            origin: index % 2 === 0 ? "user" : "agent",
        });

        expect(outcome.result.ok).toBe(true);
        if (outcome.history === undefined) throw new Error("missing history");

        document = outcome.document;
        recorded = outcome.history;
        snapshots.push(document);

        expect(recorded.redo).toEqual([]);

        expect(recorded.undo.at(-1)?.origin).toBe(
            index % 2 === 0 ? "user" : "agent",
        );
    }

    expect(recorded.undo).toHaveLength(steps.length);
    const forwards = [...snapshots];

    while (recorded.undo.length > 0) {
        const undone = undoBatch({ document: document, history: recorded });

        expect(undone.result).toEqual({
            ok: true,
            origin: recorded.undo.at(-1)?.origin,
        });

        document = undone.document;
        recorded = undone.history;
        snapshots.pop();

        expect(document).toEqual(snapshots.at(-1));
    }

    expect(undoBatch({ document: document, history: recorded }).result).toEqual(
        {
            ok: false,
            reason: "there is nothing to undo",
        },
    );

    while (recorded.redo.length > 0) {
        const redone = redoBatch({ document: document, history: recorded });

        expect(redone.result.ok).toBe(true);
        document = redone.document;
        recorded = redone.history;
    }

    expect(document).toEqual(forwards.at(-1));

    expect(redoBatch({ document: document, history: recorded }).result).toEqual(
        {
            ok: false,
            reason: "there is nothing to redo",
        },
    );

    const limited = createPageHistory(1);

    const first = applyBatch({
        document: start,
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
        history: limited,
        origin: "editor",
    });

    const second = applyBatch({
        document: first.document,
        batch: [
            { op: "setStyle", id: "n1", styles: { color: "color.foreground" } },
        ],
        catalog,
        history: historyOf(first),
        origin: "editor",
    });

    expect(second.history?.undo).toHaveLength(1);

    const back = undoBatch({
        document: second.document,
        history: historyOf(second),
    });

    expect(back.document).toEqual(first.document);

    expect(
        undoBatch({ document: back.document, history: back.history }).result,
    ).toMatchObject({
        reason: "there is nothing to undo",
    });

    const kept = undoBatch({
        document: first.document,
        history: historyOf(first),
    });

    const failed = applyBatch({
        document: kept.document,
        batch: [{ op: "update", id: "n1", props: { extra: true } }],
        catalog,
        history: kept.history,
        origin: "user",
    });

    expect(failed.document).toBe(kept.document);
    expect(failed.history).toBe(kept.history);

    expect(
        redoBatch({ document: failed.document, history: historyOf(failed) })
            .document.nodes["n1"]?.style,
    ).toEqual({
        gap: "space.4",
    });

    const stayed = applyBatch({
        document: first.document,
        batch: [{ op: "move", id: "n1", parent: "n1", index: 0 }],
        catalog,
        history: kept.history,
        origin: "user",
    });

    expect(stayed.result).toMatchObject({
        ok: false,
        reason: "the root Node cannot be moved",
    });

    expect(kept.history.redo).toHaveLength(1);

    const noop = applyBatch({
        document: withChildren(),
        batch: [{ op: "move", id: "a", parent: "n1", index: 0 }],
        catalog,
        history: kept.history,
        origin: "agent",
    });

    expect(noop.result).toMatchObject({ ok: true, changed: {} });
    expect(noop.history).toBe(kept.history);
    expect(noop.history?.undo).toEqual([]);
    expect(noop.history?.redo).toHaveLength(1);
});

test("undo can be limited to one Origin", () => {
    const history = createPageHistory(5);
    const start = stack();

    const user = applyBatch({
        document: start,
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
        history,
        origin: "user",
    });

    const agent = applyBatch({
        document: user.document,
        batch: [
            { op: "setStyle", id: "n1", styles: { color: "color.background" } },
        ],
        catalog,
        history: historyOf(user),
        origin: "agent",
    });

    const blocked = undoBatch({
        document: agent.document,
        history: historyOf(agent),
        origin: "user",
    });

    expect(blocked.document).toBe(agent.document);
    expect(blocked.history).toBe(agent.history);

    expect(blocked.result).toEqual({
        ok: false,
        reason: 'the latest Batch is from "agent"',
    });

    const undone = undoBatch({
        document: agent.document,
        history: historyOf(agent),
        origin: "agent",
    });

    expect(undone.result).toEqual({ ok: true, origin: "agent" });
    expect(undone.document.nodes["n1"]?.style).toEqual({ gap: "space.4" });
});

test("history rejects a limit or a shape it cannot record", () => {
    expect(() => createPageHistory(0)).toThrow(PageError);

    expect(() => createPageHistory(1.5)).toThrow("history limit must be a whole number from 1");

    const source = stack();
    const history = createPageHistory(2);

    expect(
        applyBatch({ document: source, batch: [], catalog, history }).result,
    ).toMatchObject({
        reason: "recording a Batch needs a history and an Origin",
    });

    expect(
        applyBatch({ document: source, batch: [], catalog, origin: "user" })
            .result,
    ).toMatchObject({
        reason: "recording a Batch needs a history and an Origin",
    });

    expect(
        applyBatch({
            document: source,
            batch: [],
            catalog,
            history: { limit: 0, undo: [], redo: [] },
            origin: "user",
        }).result,
    ).toMatchObject({ reason: "the history is not valid" });

    expect(
        undoBatch({
            document: source,
            history: { limit: 2, undo: "no" as unknown as [], redo: [] },
        }).result,
    ).toMatchObject({ reason: "the history is not valid" });

    expect(
        undoBatch({
            document: source,
            history: { limit: 2, undo: [], redo: "no" as unknown as [] },
        }).result,
    ).toMatchObject({ reason: "the history is not valid" });

    const broken = {
        limit: 2,
        undo: [{ origin: "user", forward: {}, inverse: [] }],
        redo: [],
    };

    expect(
        undoBatch({
            document: source,
            history: broken as unknown as typeof history,
        }).result,
    ).toMatchObject({
        reason: "the history is not valid",
    });

    expect(
        undoBatch({
            document: source,
            history: {
                limit: 2,
                undo: [null] as unknown as typeof history.undo,
                redo: [],
            },
        }).result,
    ).toMatchObject({ reason: "the history is not valid" });

    expect(
        redoBatch({
            document: source,
            history: {
                limit: 2,
                undo: [],
                redo: [
                    { origin: "nope", forward: [], inverse: [] },
                ] as unknown as typeof history.redo,
            },
        }).result,
    ).toMatchObject({ reason: "the history is not valid" });

    const styled = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Stack",
                props: {},
                children: [],
                style: null,
            },
        },
    } as unknown as PageDocumentType;

    expect(
        undoBatch({ document: styled, history: history }).result,
    ).toMatchObject({
        reason: "the Page document is not valid",
    });
});

/** A history whose `side` stack holds only `item`. */
function withEntry(
    item: HistoryEntryType,
    side: "undo" | "redo" = "undo",
): PageHistoryType {
    return {
        limit: 5,
        undo: side === "undo" ? [item] : [],
        redo: side === "redo" ? [item] : [],
    };
}

test("a Batch that changes nothing keeps the redo stack", () => {
    const first = applyBatch({
        document: withChildren(),
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
        history: createPageHistory(5),
        origin: "user",
    });

    const undone = undoBatch({
        document: first.document,
        history: historyOf(first),
    });

    expect(undone.history.redo).toHaveLength(1);

    for (const batch of [
        [],
        [{ op: "move", id: "a", parent: "n1", index: 0 }],
        [{ op: "setStyle", id: "n1", styles: { color: null } }],
    ]) {
        const noop = applyBatch({
            document: undone.document,
            batch,
            catalog,
            history: undone.history,
            origin: "agent",
        });

        expect(noop.result.ok).toBe(true);
        expect(noop.history).toBe(undone.history);
    }

    const redone = redoBatch({
        document: undone.document,
        history: undone.history,
    });

    expect(redone.result.ok).toBe(true);
    expect(redone.document).toEqual(first.document);
});

test("redo can be limited to one Origin", () => {
    const first = applyBatch({
        document: stack(),
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
        history: createPageHistory(5),
        origin: "agent",
    });

    const undone = undoBatch({
        document: first.document,
        history: historyOf(first),
    });

    expect(redoBatch({ ...undone, origin: "user" }).result).toEqual({
        ok: false,
        reason: 'the latest Batch is from "agent"',
    });

    expect(redoBatch({ ...undone, origin: "agent" }).result).toEqual({
        ok: true,
        origin: "agent",
    });
});

test("a forged history entry is refused, not applied", () => {
    const document = stack();
    const good: JsonPatchType = { op: "remove", path: "/nodes/n1/style" };

    const forged: unknown[] = [
        null,
        [],
        entry({ forward: "x" }),
        entry({ inverse: "x" }),
        entry({ forward: [null] }),
        entry({ forward: [[]] }),
        entry({ forward: [{ op: "move", path: "/root" }] }),
        entry({ forward: [{ op: "add", path: 5, value: 1 }] }),
        entry({ forward: [{ op: "add", path: "/root" }] }),
        entry({ inverse: [{ op: "replace", path: "/root" }] }),
        entry({ forward: [good], inverse: [good], origin: "robot" }),
    ];

    for (const [index, item] of forged.entries()) {
        const both = {
            limit: 5,
            undo: [item as HistoryEntryType],
            redo: [item as HistoryEntryType],
        };

        for (const run of [undoBatch, redoBatch]) {
            const outcome = run({ document, history: both });

            expect(outcome.result, `${index}`).toEqual({
                ok: false,
                reason: "the history is not valid",
            });
            expect(outcome.document).toBe(document);
        }
    }
});

test("an entry that no longer fits the document returns a failure", () => {
    const document = stack();
    const stale = entry({
        inverse: [{ op: "remove", path: "/nodes/gone/children/0" }],
    });

    for (const patch of [
        { op: "add", path: "/nodes/n1/children/-", value: "n1" },
        { op: "replace", path: "/nodes/n1/props/missing", value: 1 },
    ]) {
        const outcome = undoBatch({
            document,
            history: withEntry(entry({ inverse: [patch] })),
        });

        expect(outcome.result).toEqual({
            ok: false,
            reason: "the latest Batch does not fit this document",
        });
        expect(outcome.document).toBe(document);
    }

    const outcome = undoBatch({ document, history: withEntry(stale) });
    expect(outcome.result.ok).toBe(false);
    expect(outcome.history).toEqual(withEntry(stale));
});

test("an entry that would leave an invalid document returns a failure", () => {
    const document = withChildren();

    const harmful: JsonPatchType[][] = [
        [{ op: "replace", path: "/nodes/n1/children/0", value: "n1" }],
        [{ op: "add", path: "/nodes/n1/children/0", value: "c" }],
        [{ op: "remove", path: "/nodes/a" }],
    ];

    for (const [index, patches] of harmful.entries()) {
        const outcome = redoBatch({
            document,
            history: withEntry(entry({ forward: patches }), "redo"),
        });

        expect(outcome.result, `${index}`).toEqual({
            ok: false,
            reason: "the latest Batch would leave the document not valid",
        });
        expect(outcome.document).toBe(document);
        expect(outcome.history.redo).toHaveLength(1);
    }
});

test("changing the Batch after it was recorded does not change the history", () => {
    const props = { label: ["a"] as unknown };
    const batch = [
        {
            op: "add",
            parent: "n1",
            index: 0,
            type: "Button",
            id: "go",
            props: { label: "Go" },
        },
        { op: "update", id: "go", props: { label: "Next", tags: props.label } },
    ];

    const outcome = applyBatch({
        document: stack(),
        batch,
        catalog: {
            ...catalog,
            components: {
                ...catalog.components,
                Button: {
                    ...(catalog.components["Button"] as PageComponentType),
                    schema: {
                        ...(catalog.components["Button"] as PageComponentType)
                            .schema,
                        properties: {
                            label: { type: "string" },
                            tags: { type: "array" },
                        },
                    },
                },
            },
        },
        history: createPageHistory(5),
        origin: "user",
    });

    expect(outcome.result.ok).toBe(true);
    const recorded = structuredClone(historyOf(outcome));
    const document = structuredClone(outcome.document);

    (props.label as string[]).push("b");
    (batch[0]?.props as Record<string, unknown>)["label"] = "Changed";
    (batch[1]?.props as Record<string, unknown>)["label"] = "Changed";

    expect(historyOf(outcome)).toEqual(recorded);
    expect(outcome.document).toEqual(document);
    expect(outcome.document.nodes["go"]?.props["tags"]).toEqual(["a"]);
});

// The reason ends with the first problem the Catalog check finds.
const later = expect.stringMatching(
    /^the latest Batch would leave the document not valid: ./,
);

const harmful: [string, unknown[]][] = [
    [
        "an empty Button label",
        [{ op: "replace", path: "/nodes/b/props/label", value: "" }],
    ],
    [
        "an invisible Button label",
        [{ op: "replace", path: "/nodes/b/props/label", value: "​" }],
    ],
    [
        "a Button inside a Button",
        [
            { op: "remove", path: "/nodes/n1/children/1" },
            { op: "add", path: "/nodes/b/children/0", value: "c" },
        ],
    ],
    [
        "a raw color in style",
        [{ op: "add", path: "/nodes/n1/style", value: { color: "#ff0000" } }],
    ],
    [
        "a style key the Component does not allow",
        [{ op: "add", path: "/nodes/n1/style", value: { top: "space.4" } }],
    ],
    [
        "an unknown Prop",
        [{ op: "add", path: "/nodes/b/props/evil", value: "1" }],
    ],
    [
        "a Prop of the wrong type",
        [{ op: "replace", path: "/nodes/b/props/label", value: [1] }],
    ],
    [
        "a Node of an unknown type",
        [
            { op: "add", path: "/nodes/z", value: nodeOf("z", "Nope") },
            { op: "add", path: "/nodes/n1/children/0", value: "z" },
        ],
    ],
    [
        "a child its parent may not contain",
        [
            { op: "add", path: "/nodes/z", value: nodeOf("z", "Note") },
            { op: "add", path: "/nodes/n1/children/0", value: "z" },
            { op: "add", path: "/nodes/q", value: nodeOf("q", "Stack") },
            { op: "add", path: "/nodes/z/children/0", value: "q" },
        ],
    ],
];

test("undo with a catalog refuses a stepped document a Batch could not make", () => {
    const document = buttons();

    for (const [name, patches] of harmful) {
        const history = undoing(patches);

        const outcome = undoBatch({ document, history, catalog });
        expect(outcome.result, name).toEqual({ ok: false, reason: later });
        expect(outcome.document, name).toBe(document);
        expect(outcome.history, name).toBe(history);

        const redo = redoBatch({
            document,
            history: {
                limit: 5,
                undo: [],
                redo: [entry({ forward: patches })],
            },
            catalog,
        });
        expect(redo.result, name).toEqual({ ok: false, reason: later });
    }
});

test("without a catalog only the patch shape and the tree are checked", () => {
    const document = buttons();
    const emptied = undoing([
        { op: "replace", path: "/nodes/b/props/label", value: "" },
    ]);

    const outcome = undoBatch({ document, history: emptied });
    expect(outcome.result).toEqual({ ok: true, origin: "user" });
    expect(outcome.document.nodes["b"]?.props).toEqual({ label: "" });

    expect(undoBatch({ document, history: emptied, catalog }).result).toEqual({
        ok: false,
        reason: later,
    });
});

test("undo and redo with a catalog still work for a real Batch", () => {
    const first = applyBatch({
        document: stack(),
        batch: [
            { op: "setStyle", id: "n1", styles: { gap: "space.4" } },
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Go" },
            },
        ],
        catalog: { ...catalog, tokens: ["space.4"] },
        history: createPageHistory(3),
        origin: "agent",
    });

    const tokens = { ...catalog, tokens: ["space.4"] };
    const undone = undoBatch({
        document: first.document,
        history: historyOf(first),
        catalog: tokens,
    });
    // Undo returns the starting Nodes. `lastId` is not lowered.
    expect(undone.document).toEqual({ ...stack(), lastId: 2 });

    const redone = redoBatch({
        document: undone.document,
        history: undone.history,
        catalog: tokens,
    });
    expect(redone.document).toEqual(first.document);

    const dropped = redoBatch({
        document: undone.document,
        history: undone.history,
        catalog,
    });
    expect(dropped.result.ok).toBe(true);

    const unlisted = redoBatch({
        document: undone.document,
        history: undone.history,
        catalog: { ...catalog, tokens: [] },
    });
    expect(unlisted.result).toEqual({ ok: false, reason: later });
});

test("a refusal names the problem the catalog check found", () => {
    const document = buttons();
    const history = undoing([
        {
            op: "add",
            path: "/nodes/d",
            value: nodeOf("d", "Button", { label: "D" }),
        },
        { op: "add", path: "/nodes/n1/children/2", value: "d" },
    ]);
    const changed = {
        ...catalog,
        children: { ...catalog.children, Stack: [] },
    };

    expect(undoBatch({ document, history, catalog: changed }).result).toEqual({
        ok: false,
        reason: `the latest Batch would leave the document not valid: Stack cannot contain Button`,
    });
});

test("undo against a document that changed outside the history is rejected", () => {
    const added = applyBatch({
        document: stack(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                id: "b",
                props: { label: "B" },
            },
        ],
        catalog,
        history: createPageHistory(5),
        origin: "user",
    });

    const updated = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: "b", props: { label: "C" } }],
        catalog,
        history: historyOf(added),
        origin: "user",
    });

    const outside = runBatch(updated.document, [{ op: "remove", id: "b" }]);
    const undone = undoBatch({
        document: outside.document,
        history: historyOf(updated),
    });

    expect(undone.result).toEqual({
        ok: false,
        reason: "the latest Batch does not fit this document",
    });
    expect(undone.document).toBe(outside.document);
});

test("a history that is not an object is a failure, never a throw", () => {
    const document = stack();

    for (const history of [null, 5, "x", undefined]) {
        for (const step of [undoBatch, redoBatch]) {
            const outcome = step({
                document,
                history: history as unknown as PageHistoryType,
            });

            expect(outcome.result).toEqual({
                ok: false,
                reason: "the history is not valid",
            });
            expect(outcome.document).toBe(document);
        }
    }

    const outcome = applyBatch({
        document,
        batch: [],
        catalog,
        history: null as unknown as PageHistoryType,
        origin: "user",
    });

    expect(outcome.result).toEqual({
        ok: false,
        operation: 0,
        reason: "the history is not valid",
    });

    const bad = {
        limit: 3,
        undo: "no",
        redo: {},
    } as unknown as PageHistoryType;

    expect(undoBatch({ document, history: bad }).result).toEqual({
        ok: false,
        reason: "the history is not valid",
    });
});

test.each([
    ["a place past the end", { op: "remove", path: "/nodes/n1/children/0" }],
    [
        "an inherited Node",
        { op: "add", path: "/nodes/toString/style", value: {} },
    ],
])("a stored patch of %s does not fit the document", (_name, patch) => {
    expect(
        undoBatch({ document: stack(), history: undoing([patch]) }).result,
    ).toEqual({
        ok: false,
        reason: "the latest Batch does not fit this document",
    });
    expect(Object.hasOwn(Object.prototype.toString, "style")).toBe(false);
});

test.each([
    ["no value", { op: "add", path: "/nodes/n1/style" }],
    ["another op", { op: "copy", path: "/nodes/n1/style", value: {} }],
])("a stored patch with %s makes the history not valid", (_name, patch) => {
    expect(
        undoBatch({ document: stack(), history: undoing([patch]) }).result,
    ).toEqual({ ok: false, reason: "the history is not valid" });
});

test("redo writes the value of the Batch, not what the caller made of it", () => {
    const tags = ["a"];
    const outcome = applyBatch({
        document: onePage(),
        batch: [
            { op: "add", parent: "n1", index: 0, type: "S", props: { tags } },
        ],
        catalog: oneCatalog,
        history: createPageHistory(5),
        origin: "user",
    });
    tags.push("b");

    const undone = undoBatch({
        document: outcome.document,
        history: historyOf(outcome),
    });
    expect(redoBatch(undone).document).toEqual(outcome.document);
});

test("a step that was redone can be undone again, in order", () => {
    const start = stack();
    let document = start;
    let history = createPageHistory(5);
    const pages = [start];

    for (const gap of ["space.1", "space.2"]) {
        const outcome = runBatch(
            document,
            [{ op: "setStyle", id: "n1", styles: { gap } }],
            history,
        );
        document = outcome.document;
        history = historyOf(outcome);
        pages.push(document);
    }

    const recorded = history;
    const undone = undoBatch(undoBatch({ document, history }));
    expect(undone.document).toEqual(start);

    const once = redoBatch(undone);
    expect(once.document).toEqual(pages[1]);
    expect(undoBatch(once).document).toEqual(start);

    const twice = redoBatch(once);
    expect(twice.document).toEqual(pages[2]);
    expect(twice.history).toEqual(recorded);
});

test("a stored history needs a whole limit and both lists", () => {
    const step = entry({ forward: [], inverse: [] });

    for (const history of [
        { limit: 1.5, undo: [step], redo: [] },
        { limit: 5, undo: [step] },
        { limit: 5, redo: [] },
    ]) {
        expect(
            undoBatch({
                document: stack(),
                history: history as unknown as PageHistoryType,
            }).result,
        ).toEqual({ ok: false, reason: "the history is not valid" });
    }
});

/** Applies the Operations to `outdated` as one recorded Batch. */
const edited = (...batch: unknown[]) => {
    const outcome = runBatch(outdated, batch, createPageHistory(5));
    expect(outcome.result).toMatchObject({ ok: true });
    return { document: outcome.document, history: historyOf(outcome), catalog };
};

test.each([
    ["an update", { op: "update", id: "t", props: { level: "2" } }],
    ["an add", { op: "add", parent: "n1", index: 0, type: "Stack" }],
    ["a remove", { op: "remove", id: "t" }],
    ["a reorder", { op: "move", id: "t", parent: "n1", index: 0 }],
    [
        "a style beside a dropped one",
        { op: "setStyle", id: "old", styles: { gap: "space.4" } },
    ],
    [
        "a reorder of an unknown Component",
        { op: "move", id: "gone", parent: "n1", index: 0 },
    ],
])("%s on an outdated page is undone and redone", (_name, operation) => {
    const session = edited(operation);
    const undone = undoBatch(session);
    expect(undone.result).toEqual({ ok: true, origin: "user" });
    expect(undone.document.nodes).toEqual(outdated.nodes);

    const redone = redoBatch({ ...undone, catalog });
    expect(redone.result).toEqual({ ok: true, origin: "user" });
    expect(redone.document).toEqual(session.document);
});

test.each([
    [
        "Props",
        { op: "update", id: "old", props: { dropped: null } },
        "Stack.dropped is not a Prop",
    ],
    [
        "a style key",
        { op: "setStyle", id: "old", styles: { shadow: null } },
        "Stack.shadow is not a style key",
    ],
    [
        "a place",
        { op: "move", id: "inside", parent: "n1", index: 0 },
        'Component "Retired" is not defined',
    ],
    [
        "a Component",
        { op: "remove", id: "gone" },
        'Component "Retired" is not defined',
    ],
])(
    "an undo that would bring back %s not allowed is refused",
    (_name, operation, problem) => {
        const session = edited(operation);
        const undone = undoBatch(session);

        expect(undone.result).toEqual({
            ok: false,
            reason: `the latest Batch would leave the document not valid: ${problem}`,
        });
        expect(undone.document).toBe(session.document);
        expect(undone.history).toBe(session.history);
        const { document, history } = session;
        expect(undoBatch({ document, history }).result.ok).toBe(true);
    },
);

test("a step that moves an outdated Node to a place that allows it is taken", () => {
    const history = undoing([
        { op: "remove", path: "/nodes/f/children/0" },
        { op: "add", path: "/nodes/n1/children/0", value: "old" },
    ]);

    expect(undoBatch({ document: outdated, history, catalog }).result.ok).toBe(
        true,
    );
});

test("a step that writes one more wrong Prop to an outdated Node is refused", () => {
    const history = undoing([
        { op: "add", path: "/nodes/old/props/more", value: "y" },
    ]);

    expect(undoBatch({ document: outdated, history, catalog }).result.ok).toBe(
        false,
    );
});

test("every style key a step writes is checked, not only the first", () => {
    const history = undoing([
        {
            op: "add",
            path: "/nodes/n1/style",
            value: { gap: "space.4", shadow: "space.4" },
        },
    ]);

    expect(undoBatch({ document: stack(), history, catalog }).result).toEqual({
        ok: false,
        reason: "the latest Batch would leave the document not valid: Stack.shadow is not a style key",
    });
});

/** The catalog with a Component `Card` of these Props, which a Stack may hold. */
const withCard = (
    properties: Record<string, unknown>,
    required: string[] = [],
): PageCatalogType => ({
    ...catalog,
    components: {
        ...catalog.components,
        Card: {
            name: "Card",
            pattern: "static",
            parts: [{}],
            schema: schema(properties, required),
        },
    },
    children: { ...catalog.children, Stack: ["Card"] },
});

const text = { type: "string" };

test.each([
    ["drops another Prop", withCard({ title: text })],
    [
        "asks for a new Prop",
        withCard({ title: text, tone: text, label: text }, ["label"]),
    ],
    [
        "drops a value of another Prop",
        withCard({ title: text, tone: { ...text, enum: ["cold"] } }),
    ],
    [
        "may no longer sit there",
        {
            ...withCard({ title: text, tone: text }),
            children: catalog.children,
        },
    ],
])(
    "an edit is undone and redone when its Component %s later",
    (_name, later) => {
        const start: PageDocumentType = {
            root: "n1",
            nodes: {
                n1: { ...nodeOf("n1", "Stack"), children: ["c"] },
                c: nodeOf("c", "Card", { title: "A", tone: "warm" }),
            },
        };
        const outcome = applyBatch({
            document: start,
            batch: [{ op: "update", id: "c", props: { title: "B" } }],
            catalog: withCard({ title: text, tone: text }),
            history: createPageHistory(5),
            origin: "user",
        });

        const undone = undoBatch({
            document: outcome.document,
            history: historyOf(outcome),
            catalog: later,
        });
        expect(undone.result).toEqual({ ok: true, origin: "user" });
        expect(undone.document).toEqual(start);

        const redone = redoBatch({ ...undone, catalog: later });
        expect(redone.result).toEqual({ ok: true, origin: "user" });
        expect(redone.document).toEqual(outcome.document);
    },
);

test("a step may take away one of two problems of a place, and not add one", () => {
    const document: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: { ...nodeOf("n1", "Stack"), children: ["b", "s"] },
            b: { ...nodeOf("b", "Button", { label: "B" }), children: ["f"] },
            f: { ...nodeOf("f", "Stack"), children: ["x"] },
            x: nodeOf("x", "Button", { label: "X" }),
            s: nodeOf("s", "Stack"),
        },
    };
    const strict = { ...catalog, children: { ...catalog.children, Stack: [] } };
    /** Undoes a move of `x` between the Stack in the Button and the one beside it. */
    const moved = (page: PageDocumentType, from: string, to: string) =>
        undoBatch({
            document: page,
            history: undoing([
                { op: "remove", path: `/nodes/${from}/children/0` },
                { op: "add", path: `/nodes/${to}/children/0`, value: "x" },
            ]),
            catalog: strict,
        });

    const out = moved(document, "f", "s");
    expect(out.result.ok).toBe(true);
    expect(moved(out.document, "s", "f").result).toEqual({
        ok: false,
        reason: "the latest Batch would leave the document not valid: interactive Nodes cannot be nested",
    });
});
