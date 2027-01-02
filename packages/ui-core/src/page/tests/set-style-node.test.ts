import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import { createPageHistory, redoBatch, undoBatch } from "../history.js";
import type { PageCatalogType } from "../page-catalog.js";
import type { PageDocumentType } from "../page-document.js";
import {
    catalog,
    stack,
    historyOf,
    oneCatalog,
    onePage,
    twoChildren,
} from "./fixtures.js";

test("setStyle accepts Token names on allowed keys and rejects the rest", () => {
    const source = stack();

    const styled = applyBatch({
        document: source,
        batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
        catalog,
    });

    expect(styled.result).toEqual({
        ok: true,
        changed: { n1: ["gap"] },
        warnings: [],
    });

    expect(styled.document.nodes["n1"]?.style).toEqual({ gap: "space.4" });

    const again = applyBatch({
        document: styled.document,
        batch: [
            {
                op: "setStyle",
                id: "n1",
                styles: { gap: "space.2", color: "color.background" },
            },
        ],
        catalog,
    });

    expect(again.document.nodes["n1"]?.style).toEqual({
        gap: "space.2",
        color: "color.background",
    });

    expect(again.result).toMatchObject({
        changed: { n1: ["gap", "color"] },
    });

    const bad: { readonly styles: unknown; readonly reason: string }[] = [
        { styles: null, reason: "styles must be an object" },
        { styles: [], reason: "styles must be an object" },
        { styles: {}, reason: "setStyle needs at least one style key" },
        {
            styles: { margin: "space.4" },
            reason: "Stack.margin is not a style key",
        },
        {
            styles: { gap: "#fff" },
            reason: 'Stack.gap expects a Token name or null, received "#fff"',
        },
        {
            styles: { gap: "rgb(0, 0, 0)" },
            reason: 'Stack.gap expects a Token name or null, received "rgb(0, 0, 0)"',
        },
        {
            styles: { gap: "bg-red-500" },
            reason: 'Stack.gap expects a Token name or null, received "bg-red-500"',
        },
        {
            styles: { gap: "gap-1.5" },
            reason: 'Stack.gap expects a Token name or null, received "gap-1.5"',
        },
        {
            styles: { gap: "red" },
            reason: 'Stack.gap expects a Token name or null, received "red"',
        },
        {
            styles: { gap: 4 },
            reason: "Stack.gap expects a Token name or null, received 4",
        },
    ];

    for (const item of bad) {
        const outcome = applyBatch({
            document: source,
            batch: [{ op: "setStyle", id: "n1", styles: item.styles }],
            catalog,
        });

        expect(outcome.result).toMatchObject({
            ok: false,
            reason: item.reason,
        });

        expect(outcome.document).toBe(source);
    }

    expect(
        applyBatch({ document: source, batch: [{ op: "setStyle" }], catalog })
            .result,
    ).toMatchObject({ reason: "setStyle needs a Node id" });

    expect(
        applyBatch({
            document: source,
            batch: [{ op: "setStyle", id: "gone", styles: { gap: "space.4" } }],
            catalog,
        }).result,
    ).toMatchObject({ reason: 'Node "gone" was not found' });

    const added = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Save" },
            },
        ],
        catalog,
    });

    expect(
        applyBatch({
            document: added.document,
            batch: [{ op: "setStyle", id: "n2", styles: { gap: "space.4" } }],
            catalog,
        }).result,
    ).toMatchObject({ reason: "Button.gap is not a style key" });

    const unnamed: PageDocumentType = {
        root: "n1",
        nodes: { n1: { id: "n1", type: "Ghost", props: {}, children: [] } },
    };

    expect(
        applyBatch({
            document: unnamed,
            batch: [{ op: "setStyle", id: "n1", styles: { gap: "space.4" } }],
            catalog,
        }).result,
    ).toMatchObject({ reason: 'Component "Ghost" is not defined' });
});

test("setStyle accepts a Token name with a hyphen, as the default Theme has", () => {
    const styled = applyBatch({
        document: stack(),
        batch: [
            {
                op: "setStyle",
                id: "n1",
                styles: { color: "color.primary-dark" },
            },
        ],
        catalog,
    });

    expect(styled.document.nodes["n1"]?.style).toEqual({
        color: "color.primary-dark",
    });
});

test.each(["radius", "brand-color.primary"])(
    "setStyle accepts the listed Token %s, whatever its shape",
    (token) => {
        const batch = [{ op: "setStyle", id: "n1", styles: { gap: token } }];
        const tokens = ["radius", "brand-color.primary"];

        expect(
            applyBatch({
                document: stack(),
                batch,
                catalog: { ...catalog, tokens },
            }).document.nodes["n1"]?.style,
        ).toEqual({ gap: token });
        expect(
            applyBatch({
                document: stack(),
                batch,
                catalog: { ...catalog, tokens: ["space.4"] },
            }).result.ok,
        ).toBe(false);
    },
);

/** The outcome of a recorded Batch that sets `gap` and `color` on the root. */
function styled() {
    return applyBatch({
        document: stack(),
        batch: [
            {
                op: "setStyle",
                id: "n1",
                styles: { gap: "space.4", color: "color.foreground" },
            },
        ],
        catalog,
        history: createPageHistory(10),
        origin: "user",
    });
}

test("a key set to null is removed, and undo puts it back", () => {
    const first = styled();

    const second = applyBatch({
        document: first.document,
        batch: [{ op: "setStyle", id: "n1", styles: { gap: null } }],
        catalog,
        history: historyOf(first),
        origin: "user",
    });

    expect(second.result).toEqual({
        ok: true,
        changed: { n1: ["gap"] },
        warnings: [],
    });
    expect(second.document.nodes["n1"]?.style).toEqual({
        color: "color.foreground",
    });

    const undone = undoBatch({
        document: second.document,
        history: historyOf(second),
    });

    expect(undone.document).toEqual(first.document);

    expect(
        redoBatch({ document: undone.document, history: undone.history })
            .document,
    ).toEqual(second.document);
});

test("removing the last key removes the style object, and undo restores it", () => {
    const first = styled();

    const cleared = applyBatch({
        document: first.document,
        batch: [
            { op: "setStyle", id: "n1", styles: { gap: null, color: null } },
        ],
        catalog,
        history: historyOf(first),
        origin: "user",
    });

    expect(cleared.result.ok).toBe(true);
    expect(Object.hasOwn(cleared.document.nodes["n1"] ?? {}, "style")).toBe(
        false,
    );

    const undone = undoBatch({
        document: cleared.document,
        history: historyOf(cleared),
    });

    expect(undone.document).toEqual(first.document);
});

test("unsetting a key that is not set, or setting the same value, is a no-op", () => {
    const first = styled();

    for (const styles of [
        { gap: "space.4" },
        { gap: "space.4", color: "color.foreground" },
    ]) {
        const same = applyBatch({
            document: first.document,
            batch: [{ op: "setStyle", id: "n1", styles }],
            catalog,
            history: historyOf(first),
            origin: "user",
        });

        expect(same.history).toBe(historyOf(first));
    }

    const bare = applyBatch({
        document: stack(),
        batch: [{ op: "setStyle", id: "n1", styles: { gap: null } }],
        catalog,
        history: createPageHistory(3),
        origin: "user",
    });

    expect(bare.result.ok).toBe(true);
    expect(bare.history?.undo).toEqual([]);
    expect(Object.hasOwn(bare.document.nodes["n1"] ?? {}, "style")).toBe(false);
});

test("a style that has some keys left is replaced whole", () => {
    const first = styled();

    const second = applyBatch({
        document: first.document,
        batch: [
            {
                op: "setStyle",
                id: "n1",
                styles: { gap: null, color: "color.x" },
            },
        ],
        catalog,
        history: historyOf(first),
        origin: "user",
    });

    expect(historyOf(second).undo[1]?.forward).toEqual([
        { op: "replace", path: "/nodes/n1/style", value: { color: "color.x" } },
    ]);
});

test("a null needs an allowed key, and other values are still checked", () => {
    const source = stack();

    /**
     * The result of a `setStyle` with these `styles`, which may be of any
     * type.
     */
    const bad = (styles: unknown) =>
        applyBatch({
            document: source,
            batch: [{ op: "setStyle", id: "n1", styles }],
            catalog,
        }).result;

    expect(bad({ width: null })).toEqual({
        ok: false,
        operation: 0,
        reason: "Stack.width is not a style key",
    });

    expect(bad({ gap: 4 })).toEqual({
        ok: false,
        operation: 0,
        reason: "Stack.gap expects a Token name or null, received 4",
    });
});

test("a catalog with a Token list rejects a Token that is not in it", () => {
    const known = { ...catalog, tokens: ["space.4", "color.foreground"] };

    /**
     * The result of setting `gap` on a new root, checked against
     * `definitions`.
     */
    const set = (value: string | null, definitions: PageCatalogType = known) =>
        applyBatch({
            document: stack(),
            batch: [{ op: "setStyle", id: "n1", styles: { gap: value } }],
            catalog: definitions,
        }).result;

    expect(set("space.4")).toMatchObject({ ok: true });
    expect(set(null)).toMatchObject({ ok: true });
    expect(set("space.9")).toEqual({
        ok: false,
        operation: 0,
        reason: 'Stack.gap uses Token "space.9", which is not defined',
    });

    expect(set("space.9", catalog)).toMatchObject({ ok: true });
});

/**
 * The base document with an empty `style` object on `p`, which no Batch
 * writes.
 */
function withEmptyStyle(): PageDocumentType {
    const document = structuredClone(twoChildren()) as unknown as {
        nodes: Record<string, { style?: unknown }>;
    };
    (document.nodes["p"] as { style?: unknown }).style = {};
    return document as unknown as PageDocumentType;
}

test("a setStyle that removes no key leaves an empty style object", () => {
    const document = withEmptyStyle();
    const history = createPageHistory(5);
    const alone = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [{ op: "setStyle", id: "p", styles: { bg: null } }],
        history,
        origin: "user",
    });

    expect(alone.result).toEqual({ ok: true, changed: {}, warnings: [] });
    expect(alone.document).toBe(document);
    expect(alone.history).toBe(history);

    const larger = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [
            { op: "setStyle", id: "p", styles: { bg: null } },
            { op: "update", id: "q", props: { a: "m" } },
        ],
    });

    expect(larger.document.nodes["p"]).toEqual(document.nodes["p"]);
    expect(larger.document.nodes["p"]?.style).toEqual({});
    expect(larger.result.ok && larger.result.changed).toEqual({ q: ["a"] });
});

test("a setStyle that removes the last key removes style and undoes", () => {
    const document = withEmptyStyle();
    const history = createPageHistory(5);
    const set = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [
            { op: "setStyle", id: "p", styles: { bg: "c.a" } },
            { op: "setStyle", id: "p", styles: { bg: null } },
        ],
        history,
        origin: "user",
    });

    expect(Object.hasOwn(set.document.nodes["p"] ?? {}, "style")).toBe(false);
    expect(set.result.ok && set.result.changed).toEqual({ p: [] });

    const undone = undoBatch({
        document: set.document,
        history: set.history as never,
    });
    expect(undone.document.nodes["p"]?.style).toEqual({});

    const styled = applyBatch({
        document: set.document,
        catalog: oneCatalog,
        batch: [{ op: "setStyle", id: "p", styles: { bg: "c.a" } }],
    }).document;
    const removed = applyBatch({
        document: styled,
        catalog: oneCatalog,
        batch: [{ op: "setStyle", id: "p", styles: { bg: null } }],
        history,
        origin: "user",
    });
    expect(Object.hasOwn(removed.document.nodes["p"] ?? {}, "style")).toBe(
        false,
    );
    expect(removed.result.ok && removed.result.changed).toEqual({ p: ["bg"] });
});

test("a style key named __proto__ is written as an own key", () => {
    const styles = JSON.parse('{"__proto__":"c.a"}') as unknown;
    const outcome = applyBatch({
        document: onePage(),
        catalog: oneCatalog,
        batch: [{ op: "setStyle", id: "n1", styles }],
    });
    const style = outcome.document.nodes["n1"]?.style ?? {};

    expect(outcome.result).toMatchObject({
        ok: true,
        changed: { n1: ["__proto__"] },
    });
    expect(Object.hasOwn(style, "__proto__")).toBe(true);
    expect(Object.getPrototypeOf(style)).toBe(Object.prototype);
});
