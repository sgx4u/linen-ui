import { expect, test } from "vitest";
import { applyScript } from "../../agent/apply-script.js";
import { definitionsByName, pageOutline } from "../../agent/outline.js";
import { defineComponent } from "../../definitions/define-component.js";
import { timerDefinition } from "../../tests/components.js";
import { applyBatch } from "../batch.js";
import { pageDocumentProblem } from "../check-document.js";
import { createPageHistory, undoBatch } from "../history.js";
import {
    pageCatalog,
    pageComponent,
    type PageCatalogType,
} from "../page-catalog.js";
import {
    createPageDocument,
    type PageDocumentType,
    type PageNodeType,
} from "../page-document.js";
import {
    mixedCatalog,
    stack,
    oneCatalog,
    onePage,
    catalog,
    historyOf,
    runBatch,
    buttons,
    sparse,
} from "./fixtures.js";

test("unknown Props, wrong types, and a bad Batch are named", () => {
    const source = stack();
    const definitions = mixedCatalog();

    const withTier = applyBatch({
        document: source,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "PricingTier",
                id: "tier",
            },
            {
                op: "add",
                parent: "n1",
                index: 1,
                type: "Button",
                props: { label: "Save" },
                id: "button",
            },
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Heading",
                props: { tone: "calm", text: "Hello" },
                id: "heading",
            },
        ],
        catalog: definitions,
    });

    expect(withTier.result.ok).toBe(true);
    const document = withTier.document;

    expect(
        applyBatch({
            document: document,
            batch: [
                { op: "update", id: "tier", props: { highlighted: "yes" } },
            ],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: 'PricingTier.highlighted expects boolean, received "yes"',
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { extra: true } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Button.extra is not a Prop",
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { variant: "huge" } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: 'Button.variant expects primary|outline, received "huge"',
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { label: 1 } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Button.label expects string, received 1",
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { tags: "no" } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: 'Button.tags expects string[], received "no"',
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { tags: [1] } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Button.tags expects string[], received [1]",
    });

    const circular: Record<string, unknown> = {};
    circular["self"] = circular;

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "button", props: { label: circular } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Button.label expects string, received an unsupported value",
    });

    expect(
        applyBatch({
            document: document,
            batch: [
                {
                    op: "update",
                    id: "button",
                    props: { label: () => undefined },
                },
            ],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Button.label expects string, received an unsupported value",
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "heading", props: { text: "" } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "Heading needs an accessible name: write it in text, even where no words show",
    });

    expect(
        applyBatch({
            document: document,
            batch: [{ op: "update", id: "heading", props: { tone: "other" } }],
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: 'Heading.tone expects calm, received "other"',
    });

    expect(
        applyBatch({
            document: document,
            batch: { op: "add" },
            catalog: definitions,
        }).result,
    ).toEqual({
        ok: false,
        operation: 0,
        reason: "a Batch must be a list of Operations",
    });
});

const meter = defineComponent({
    name: "Meter",
    description: "Shows a value on a scale.",
    pattern: "static",
    parts: { root: { element: "div" } },
    props: {
        value: { type: "number", required: true },
        steps: { type: "number", min: 1, max: 10, whole: true, default: 5 },
    },
    classes: {},
});

const virtualizerDefinition = defineComponent({
    name: "Virtualizer",
    description: "Draws only the items of a list that are near the view.",
    pattern: "static",
    parts: { root: { element: "div" } },
    props: {
        count: { type: "number", min: 0, whole: true, required: true },
        itemSize: { type: "number", min: 1, required: true },
        overscan: { type: "number", min: 0, whole: true, default: 0 },
    },
    classes: {},
});

const meterCatalog: PageCatalogType = {
    components: {
        Meter: pageComponent(meter),
        Virtualizer: pageComponent(virtualizerDefinition),
    },
    children: { Meter: ["Meter", "Virtualizer"] },
};

/** A new Page document whose root is a Meter with the value 1.5. */
function meterPage(): PageDocumentType {
    return createPageDocument({
        type: "Meter",
        props: { value: 1.5 },
        catalog: meterCatalog,
    });
}

/** The result of updating the root Meter with `props`. */
function updateMeter(props: Record<string, unknown>) {
    const document = meterPage();

    return applyBatch({
        document,
        batch: [{ op: "update", id: document.root, props }],
        catalog: meterCatalog,
    }).result;
}

test("a number Prop is stored as a number, with its default", () => {
    const document = meterPage();

    expect(document.nodes[document.root]?.props).toEqual({
        value: 1.5,
        steps: 5,
    });
    expect(updateMeter({ value: -3, steps: 10 })).toMatchObject({ ok: true });
    expect(updateMeter({ value: 0 })).toMatchObject({ ok: true });
});

test.each([
    [{ value: "abc" }, 'Meter.value expects a number, received "abc"'],
    [{ value: "3" }, 'Meter.value expects a number, received "3"'],
    [{ value: Number.NaN }, "Meter.value expects a number, received NaN"],
    [
        { value: Number.POSITIVE_INFINITY },
        "Meter.value expects a number, received Infinity",
    ],
    [
        { value: Number.NEGATIVE_INFINITY },
        "Meter.value expects a number, received -Infinity",
    ],
    [{ value: true }, "Meter.value expects a number, received true"],
    [
        { steps: 2.5 },
        "Meter.steps expects a whole number from 1 to 10, received 2.5",
    ],
    [
        { steps: 0 },
        "Meter.steps expects a whole number from 1 to 10, received 0",
    ],
    [
        { steps: 11 },
        "Meter.steps expects a whole number from 1 to 10, received 11",
    ],
])("a Batch rejects %j", (props, reason) => {
    expect(updateMeter(props)).toEqual({ ok: false, operation: 0, reason });
});

test("a required number cannot be removed, and an optional one can", () => {
    expect(updateMeter({ value: null })).toMatchObject({
        ok: false,
        reason: "Meter.value is required and cannot be removed",
    });
    expect(updateMeter({ steps: null })).toMatchObject({
        ok: true,
        changed: { n1: ["steps"] },
    });
});

test("a stored document with a number out of range is not valid for the catalog", () => {
    const document = meterPage();
    const stored = {
        ...document,
        nodes: {
            [document.root]: {
                ...document.nodes[document.root]!,
                props: { value: 1, steps: 99 },
            },
        },
    };

    expect(
        pageDocumentProblem({ document: stored, catalog: meterCatalog }),
    ).toBe("Meter.steps expects a whole number from 1 to 10, received 99");
});

test("a catalog whose number limit is not a number is not valid", () => {
    for (const limit of ["0", Number.NaN, null]) {
        const broken = {
            ...meterCatalog,
            components: {
                ...meterCatalog.components,
                Meter: {
                    ...meterCatalog.components["Meter"],
                    schema: {
                        ...meter.schema,
                        properties: {
                            value: { type: "number", minimum: limit },
                        },
                    },
                },
            },
        } as unknown as PageCatalogType;

        expect(
            applyBatch({ document: meterPage(), batch: [], catalog: broken })
                .result,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: "the catalog is not valid",
        });
    }
});

test("a Virtualizer takes numbers for its count and item size", () => {
    const document = meterPage();
    /** The outcome of adding a Virtualizer with `props` under the root. */
    const add = (props: Record<string, unknown>) =>
        applyBatch({
            document,
            batch: [
                {
                    op: "add",
                    parent: document.root,
                    index: 0,
                    type: "Virtualizer",
                    props,
                },
            ],
            catalog: meterCatalog,
        });

    const added = add({ count: 200, itemSize: 32.5 });
    expect(added.result).toMatchObject({ ok: true });
    expect(added.document.nodes["n2"]?.props).toEqual({
        count: 200,
        itemSize: 32.5,
        overscan: 0,
    });
    expect(add({ count: "200", itemSize: 32 }).result).toMatchObject({
        ok: false,
        reason: 'Virtualizer.count expects a whole number from 0, received "200"',
    });
});

test("the Outline prints a number, and a line script sets one", () => {
    const document = meterPage();

    expect(pageOutline(document, definitionsByName([meter]))).toContain("n1 Meter value=1.5");

    const result = applyScript({
        session: { document, catalog: meterCatalog, components: [meter] },
        script: "set n1 value=8",
    });
    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["n1"]?.props["value"]).toBe(8);
});

const card = defineComponent({
    name: "Card",
    description: "Links to pages.",
    pattern: "static",
    parts: { root: { element: "div" } },
    props: {
        href: { type: "text", format: "url", default: "/" },
        more: { type: "text-list", format: "url" },
        note: { type: "text" },
    },
    classes: {},
});

const cardCatalog: PageCatalogType = {
    components: { Card: pageComponent(card) },
    children: {},
};

const refused = "is a URL that can run script, which is not allowed";

/** The result of updating the root Card with `props`. */
function updateCard(props: Record<string, unknown>) {
    return applyBatch({
        document: createPageDocument({ type: "Card", catalog: cardCatalog }),
        catalog: cardCatalog,
        batch: [{ op: "update", id: "n1", props }],
    }).result;
}

test("a URL Prop says so in the generated schema", () => {
    expect(card.schema.properties["href"]).toEqual({
        type: "string",
        format: "uri-reference",
        default: "/",
    });
    expect(card.schema.properties["more"]).toEqual({
        type: "array",
        items: { type: "string", format: "uri-reference" },
    });
    expect(card.schema.properties["note"]).toEqual({ type: "string" });
    expect(card.props[0]).toMatchObject({ name: "href", format: "url" });
});

test("a URL that can run script is rejected, however it is spelled", () => {
    for (const href of [
        "javascript:alert(1)",
        "JavaScript:alert(1)",
        "  javascript:alert(1)",
        "java\tscr\nipt:alert(1)",
        "\u0001javascript:alert(1)",
        "vbscript:msgbox(1)",
        "data:text/html,<script>alert(1)</script>",
    ]) {
        expect(updateCard({ href }), href).toEqual({
            ok: false,
            operation: 0,
            reason: `Card.href ${refused}`,
        });
    }

    expect(updateCard({ more: ["/a", "javascript:alert(1)"] })).toMatchObject({
        ok: false,
        reason: `Card.more ${refused}`,
    });
    expect(() =>
        createPageDocument({
            type: "Card",
            catalog: cardCatalog,
            props: { href: "javascript:alert(1)" },
        }),
    ).toThrow(`Card.href ${refused}`);
});

test("an ordinary URL passes, and a Prop that is not a URL is not read as one", () => {
    for (const href of [
        "/pricing",
        "#top",
        "https://example.com/a?b=c",
        "mailto:a@example.com",
        "data:image/png;base64,AAAA",
        "javascript",
        "",
    ]) {
        expect(updateCard({ href }), href).toMatchObject({ ok: true });
    }

    expect(updateCard({ more: ["/a", "https://example.com"] })).toMatchObject({
        ok: true,
    });
    expect(updateCard({ note: "JavaScript: The Good Parts" })).toMatchObject({
        ok: true,
    });
});

test("a list Prop with a hole is rejected by add, update and create", () => {
    const document = onePage();
    const added = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "S",
                props: { tags: sparse() },
            },
        ],
    });
    const updated = applyBatch({
        document,
        catalog: oneCatalog,
        batch: [{ op: "update", id: "n1", props: { tags: sparse() } }],
    });

    const refused = {
        ok: false,
        operation: 0,
        reason: 'S.tags expects string[], received [null,"a",null]',
    };
    expect(added.result).toEqual(refused);
    expect(updated.result).toEqual(refused);
    expect(() =>
        createPageDocument({
            type: "S",
            catalog: oneCatalog,
            props: { tags: sparse() },
        }),
    ).toThrow("S.tags expects string[]");
});

test("a rejected value prints as something a reader understands and never throws", () => {
    const document = onePage();
    const reasons = [Symbol("x"), 10n, undefined, () => 1].map((value) => {
        const outcome = applyBatch({
            document,
            catalog: oneCatalog,
            batch: [{ op: "update", id: "n1", props: { a: value } }],
        });
        return outcome.result.ok ? "accepted" : outcome.result.reason;
    });
    expect(reasons).toEqual([
        "S.a expects string, received an unsupported value",
        "S.a expects string, received an unsupported value",
        "S.a expects string, received an unsupported value",
        "S.a expects string, received an unsupported value",
    ]);
});

test.each([
    ["a Date", new Date()],
    ["a Map", new Map()],
    ["an array", []],
    ["null", null],
])(
    "props that are %s are rejected like any value that is not a plain object",
    (_name, props) => {
        const reason = "props must be an object";
        const document = onePage();
        const added = applyBatch({
            document,
            catalog: oneCatalog,
            batch: [{ op: "add", parent: "n1", index: 0, type: "S", props }],
        });
        const updated = applyBatch({
            document,
            catalog: oneCatalog,
            batch: [{ op: "update", id: "n1", props }],
        });
        const styled = applyBatch({
            document,
            catalog: oneCatalog,
            batch: [{ op: "setStyle", id: "n1", styles: props }],
        });

        expect(added.result).toEqual({ ok: false, operation: 0, reason });
        expect(updated.result).toEqual({ ok: false, operation: 0, reason });
        expect(styled.result).toEqual({
            ok: false,
            operation: 0,
            reason: "styles must be an object",
        });
    },
);

test("null removes an optional Prop and undo puts it back", () => {
    const added = applyBatch({
        document: stack(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Heading",
                id: "h",
                props: { level: "2" },
            },
        ],
        catalog,
        history: createPageHistory(5),
        origin: "user",
    });

    const removed = applyBatch({
        document: added.document,
        batch: [{ op: "update", id: "h", props: { level: null } }],
        catalog,
        history: historyOf(added),
        origin: "user",
    });

    expect(removed.document.nodes["h"]?.props).toEqual({});
    expect(removed.result).toMatchObject({ changed: { h: ["level"] } });

    const undone = undoBatch({
        document: removed.document,
        history: historyOf(removed),
    });
    expect(undone.document).toEqual(added.document);

    const again = runBatch(removed.document, [
        { op: "update", id: "h", props: { level: null } },
    ]);
    expect(again.result).toEqual({ ok: true, changed: {}, warnings: [] });
});

test("null is rejected for a required or unknown Prop", () => {
    const document = buttons();

    expect(
        runBatch(document, [{ op: "update", id: "b", props: { label: null } }])
            .result,
    ).toMatchObject({
        ok: false,
        reason: "Button.label is required and cannot be removed",
    });

    expect(
        runBatch(document, [{ op: "update", id: "b", props: { nope: null } }])
            .result,
    ).toMatchObject({ ok: false, reason: "Button.nope is not a Prop" });
});

test("a component that is not a Prop shape still fails closed", () => {
    expect(
        applyBatch({
            document: stack(),
            batch: [{ op: "add", parent: "n1", index: 0, type: "Button" }],
            catalog: {
                ...catalog,
                components: {
                    ...catalog.components,
                    Button: { ...catalog.components["Button"], parts: [] },
                },
            } as PageCatalogType,
        }).result,
    ).toMatchObject({ ok: false, operation: 0 });
});

test("an update with a value that cannot be stored names the Operation", () => {
    const made = applyBatch({
        document: stack(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "Go" },
                id: "b",
            },
        ],
        catalog,
    });

    const loop: Record<string, unknown> = {};
    loop["self"] = loop;

    for (const label of [
        () => 1,
        Symbol("s"),
        1n,
        new Date(0),
        loop,
        Number.POSITIVE_INFINITY,
    ]) {
        const outcome = applyBatch({
            document: made.document,
            batch: [
                { op: "update", id: "b", props: { label: "Fine" } },
                { op: "update", id: "b", props: { label } },
            ],
            catalog,
        });

        expect(outcome.result).toMatchObject({ ok: false, operation: 1 });
        expect(outcome.document).toBe(made.document);
    }
});

test("null takes off a Prop and a style key that the Component dropped", () => {
    const old = buttons();
    const stored = {
        ...old,
        nodes: {
            ...old.nodes,
            b: {
                ...(old.nodes["b"] as PageNodeType),
                props: { label: "Go", tone: "loud" },
                style: { shade: "color.primary" },
            },
        },
    };
    const run = (props: Record<string, unknown>) =>
        runBatch(stored, [{ op: "update", id: "b", props }]);

    expect(run({ label: "Stop" }).result).toMatchObject({
        ok: false,
        reason: "Button.tone is not a Prop",
    });
    expect(run({ tone: "quiet" }).result.ok).toBe(false);
    expect(run({ tone: null, nope: null }).result).toMatchObject({
        reason: "Button.nope is not a Prop",
    });
    expect(
        run({ label: "Stop", tone: null }).document.nodes["b"]?.props,
    ).toEqual({ label: "Stop" });

    const { document } = runBatch(stored, [
        { op: "update", id: "b", props: { tone: null } },
        { op: "setStyle", id: "b", styles: { shade: null } },
    ]);
    expect(document.nodes["b"]?.style).toBeUndefined();
    expect(pageDocumentProblem({ document, catalog })).toBeUndefined();
});

test("null takes off a stored Prop whose value is null", () => {
    const old = buttons();
    const stored = {
        ...old,
        nodes: {
            ...old.nodes,
            b: {
                ...(old.nodes["b"] as PageNodeType),
                props: { label: "Go", tone: null },
            },
        },
    };
    const { document, result } = runBatch(stored, [
        { op: "update", id: "b", props: { tone: null } },
    ]);

    expect(result).toMatchObject({ ok: true, changed: { b: ["tone"] } });
    expect(document.nodes["b"]?.props).toEqual({ label: "Go" });
});

test("a date and time Prop takes a moment with its zone, and no other text", () => {
    const catalog: PageCatalogType = {
        components: { Timer: pageComponent(timerDefinition) },
        children: {},
    };
    const document: PageDocumentType = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Timer",
                props: { label: "Sale", endsAt: "2030-01-31T09:00:00Z" },
                children: [],
            },
        },
    };
    const update = (endsAt: string) =>
        applyBatch({
            document,
            catalog,
            batch: [{ op: "update", id: "n1", props: { endsAt } }],
        }).result;

    expect(update("2030-02-01T09:00:00+01:00")).toMatchObject({ ok: true });
    expect(update("tomorrow")).toMatchObject({
        ok: false,
        reason: expect.stringContaining("expects a date-time"),
    });
});

test("a shortcut is modifiers and one key, and an empty text turns off a default one", () => {
    const panel = defineComponent({
        name: "Panel",
        description: "A box.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: {
            open: { type: "text", format: "shortcut" },
            fold: { type: "text", format: "shortcut", default: "mod+b" },
            zone: { type: "text", format: "time-zone", default: "UTC" },
        },
        classes: {},
    });
    const catalog = pageCatalog([panel]);
    /** The reason the Props are rejected, or `undefined`. */
    const reasonOf = (props: Record<string, unknown>): string | undefined => {
        const { result } = applyBatch({
            document: createPageDocument({ type: "Panel", catalog }),
            catalog,
            batch: [{ op: "update", id: "n1", props }],
        });

        return result.ok ? undefined : result.reason;
    };

    expect(reasonOf({ open: "Ctrl+K", fold: "" })).toBeUndefined();
    expect(reasonOf({ fold: "Cmd+K" })).toBe('Panel.fold expects a shortcut, such as "mod+k", received "Cmd+K"');
    expect(reasonOf({ open: "" })).toBe('Panel.open expects a shortcut, such as "mod+k", received ""');
    expect(reasonOf({ zone: "" })).toContain("Panel.zone expects a time-zone");
});

test("a list Prop with values takes only those", () => {
    const panel = defineComponent({
        name: "Panel",
        description: "A box.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: { effects: { type: "text-list", values: ["ripple", "tilt"] } },
        classes: {},
    });
    expect(panel.schema.properties.effects).toEqual({
        type: "array",
        items: { type: "string", enum: ["ripple", "tilt"] },
    });

    const catalog: PageCatalogType = {
        components: { Panel: pageComponent(panel) },
        children: {},
    };
    /** The result of updating the root Panel with `effects`. */
    const update = (effects: unknown) =>
        applyBatch({
            document: createPageDocument({ type: "Panel", catalog }),
            catalog,
            batch: [{ op: "update", id: "n1", props: { effects } }],
        }).result;

    expect(update(["tilt"])).toMatchObject({ ok: true });
    for (const wrong of [["blur"], "tilt"]) {
        expect(update(wrong)).toMatchObject({
            ok: false,
            reason: expect.stringContaining("expects ripple|tilt[]"),
        });
    }
});
