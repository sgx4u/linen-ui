import { expect, test } from "vitest";
import { defineComponent } from "../../definitions/define-component.js";
import { applyBatch } from "../batch.js";
import { catalogProblem } from "../check-catalog.js";
import { pageDocumentProblem } from "../check-document.js";
import { pageComponent, type PageCatalogType } from "../page-catalog.js";
import { createPageDocument, type PageDocumentType } from "../page-document.js";
import { mixedCatalog, stack, catalog, empty } from "./fixtures.js";

/** Whether a Button with this label can be added. */
function accepted(label: string): boolean {
    return applyBatch({
        document: stack(),
        catalog: mixedCatalog(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label },
            },
        ],
    }).result.ok;
}

test.each([
    ["a combining grapheme joiner", "\u034F"],
    ["a khmer inherent vowel", "\u17B4"],
    ["another khmer inherent vowel", "\u17B5"],
    ["a variation selector", "\uFE0F"],
    ["a mongolian variation selector", "\u180B"],
    ["a variation selector supplement", "\u{E0100}"],
    ["a combining mark", "\u0301"],
    ["marks and a space", " \u034F\uFE0F "],
    ["a zero width space", "\u200B"],
    ["a word joiner", "\u2060"],
    ["a byte order mark", "\uFEFF"],
    ["a soft hyphen", "\u00AD"],
    ["a mongolian vowel separator", "\u180E"],
    ["a bidi mark", "\u200E\u202E"],
    ["a no-break space", "\u00A0"],
    ["an ideographic space", "\u3000"],
    ["a braille blank", "\u2800"],
    ["a hangul filler", "\u3164\u115F\u1160\uFFA0"],
    ["nothing", ""],
])("%s is a blank name", (_title, label) => {
    expect(accepted(label)).toBe(false);
});

test.each([
    ["Go", "Go"],
    ["a check mark", "\u2713"],
    ["an arrow", "\u2192"],
    ["an emoji", "\u{1F642}"],
    ["a family emoji", "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"],
    ["an arabic digit", "\u0661"],
    ["a han character", "\u6F22"],
    ["a letter among blanks", "\u200B\u034FA"],
    ["a punctuation mark", "."],
    ["an information mark", "\u2139"],
    ["a letter after a braille blank", "\u2800a"],
])("%s is a name", (_title, label) => {
    expect(accepted(label)).toBe(true);
});

const meter = defineComponent({
    name: "Meter",
    description: "Shows a level.",
    pattern: "static",
    parts: { root: { element: "div", role: "meter", nameRequired: true } },
    props: {
        value: { type: "text", required: true },
        label: { type: "text", default: "Level" },
    },
    classes: {},
    nameProp: "label",
});

const namedCatalog: PageCatalogType = {
    components: { Meter: pageComponent(meter) },
    children: { Meter: ["Meter"] },
};

test("the catalog entry carries the name Prop of its Definition", () => {
    expect(pageComponent(meter).nameProp).toBe("label");
    expect(catalogProblem(namedCatalog)).toBeUndefined();
});

test("a blank value of the stated name Prop is rejected, a default is a name", () => {
    const document = createPageDocument({
        type: "Meter",
        catalog: namedCatalog,
        props: { value: "3" },
    });

    expect(document.nodes["n1"]?.props).toEqual({ value: "3", label: "Level" });
    expect(() =>
        createPageDocument({
            type: "Meter",
            catalog: namedCatalog,
            props: { value: "3", label: "  " },
        }),
    ).toThrow("Meter needs an accessible name");

    const blank = applyBatch({
        document,
        catalog: namedCatalog,
        batch: [{ op: "update", id: "n1", props: { label: "\u200b" } }],
    });
    expect(blank.result).toEqual({
        ok: false,
        operation: 0,
        reason: "Meter needs an accessible name: write it in label, even where no words show",
    });

    // The other required Prop is not taken for the name.
    const value = applyBatch({
        document,
        catalog: namedCatalog,
        batch: [{ op: "update", id: "n1", props: { value: "" } }],
    });
    expect(value.result).toMatchObject({ ok: true });
});

test("a name Prop that a Node does not hold has the name of its default", () => {
    const named = createPageDocument({
        type: "Meter",
        catalog: namedCatalog,
        props: { value: "3", label: "Fuel" },
    });
    const removed = applyBatch({
        document: named,
        catalog: namedCatalog,
        batch: [{ op: "update", id: "n1", props: { label: null } }],
    });

    expect(removed.result).toMatchObject({
        ok: true,
        changed: { n1: ["label"] },
    });
    expect(removed.document.nodes["n1"]?.props).toEqual({ value: "3" });
    expect(
        pageDocumentProblem({
            document: removed.document,
            catalog: namedCatalog,
        }),
    ).toBeUndefined();
    expect(
        applyBatch({
            document: removed.document,
            catalog: namedCatalog,
            batch: [{ op: "update", id: "n1", props: { value: "4" } }],
        }).result,
    ).toMatchObject({ ok: true });
});

test("a name Prop that is not a string property makes the catalog not valid", () => {
    const entry = pageComponent(meter);
    /** A Catalog of one Meter with this `nameProp`. */
    const withName = (nameProp: unknown): unknown => ({
        components: { Meter: { ...entry, nameProp } },
        children: {},
    });

    expect(catalogProblem(withName("value"))).toBeUndefined();
    for (const nameProp of ["missing", "toString", 7, null]) {
        expect(catalogProblem(withName(nameProp))).toBe("the catalog is not valid");
    }

    const flag = {
        components: {
            Meter: {
                ...entry,
                nameProp: "on",
                schema: {
                    ...entry.schema,
                    properties: { on: { type: "boolean" } },
                },
            },
        },
        children: {},
    };
    expect(catalogProblem(flag)).toBe("the catalog is not valid");
});

const link = defineComponent({
    name: "Link",
    description: "Goes somewhere.",
    pattern: "link",
    parts: { root: { element: "a", role: "link", nameRequired: true } },
    props: {
        href: { type: "text", required: true },
        label: { type: "text", required: true },
    },
    classes: {},
});

const linkCatalog: PageCatalogType = {
    ...catalog,
    components: {
        ...catalog.components,
        Link: pageComponent(link),
        Bare: {
            name: "Bare",
            pattern: "link",
            parts: [{ nameRequired: true }],
            schema: empty,
        },
        Unflagged: {
            name: "Unflagged",
            pattern: "button",
            parts: [{}],
            schema: empty,
        },
    },
    children: {
        ...catalog.children,
        Stack: [...(catalog.children["Stack"] ?? []), "Link", "Bare"],
    },
};

/** A new Page document with an empty Stack root. */
function linkStack(): PageDocumentType {
    return createPageDocument({ type: "Stack", catalog: linkCatalog });
}

/** The outcome of adding a `type` Node with `props` under a new root. */
function add(props: Record<string, unknown>, type: string) {
    return applyBatch({
        document: linkStack(),
        batch: [{ op: "add", parent: "n1", index: 0, type, props }],
        catalog: linkCatalog,
    });
}

/** The result expected when a Node has no accessible name. */
const needsName = (type: string) => ({
    ok: false,
    operation: 0,
    reason: `${type} needs an accessible name: write it in label, even where no words show`,
});

const invisible = [
    "​",
    "⠀",
    "᠎",
    "⁠",
    "﻿",
    "­",
    "ㅤ",
    "ᅟ",
    "ᅠ",
    "ﾠ",
    "‎‏‪‮⁦⁩؜",
    "‍",
    " \t\n 　",
    "\u0007",
];

test("a Link and a Button are rejected without a visible label", () => {
    const hidden = ["", "   ", ...invisible];

    for (const type of ["Link", "Button"]) {
        const extra = type === "Link" ? { href: "/a" } : {};

        expect(add(extra, type).result).toEqual(needsName(type));

        for (const label of hidden) {
            expect(
                add({ ...extra, label }, type).result,
                JSON.stringify(label),
            ).toEqual(needsName(type));
        }

        expect(add({ ...extra, label: "Docs" }, type).result.ok).toBe(true);
    }
});

test("a Link and a Button keep their name through update and unset", () => {
    for (const type of ["Link", "Button"]) {
        const extra = type === "Link" ? { href: "/a" } : {};
        const made = applyBatch({
            document: linkStack(),
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type,
                    props: { ...extra, label: "Docs" },
                    id: "x",
                },
            ],
            catalog: linkCatalog,
        });

        expect(made.result.ok).toBe(true);

        for (const label of ["", "  ", "​", "⠀", "ㅤ"]) {
            expect(
                applyBatch({
                    document: made.document,
                    batch: [{ op: "update", id: "x", props: { label } }],
                    catalog: linkCatalog,
                }).result,
            ).toEqual(needsName(type));
        }

        expect(
            applyBatch({
                document: made.document,
                batch: [{ op: "update", id: "x", props: { label: null } }],
                catalog: linkCatalog,
            }).result,
        ).toEqual({
            ok: false,
            operation: 0,
            reason: `${type}.label is required and cannot be removed`,
        });
    }
});

test("a catalog entry of a naming pattern without a label fails closed", () => {
    for (const type of ["Bare", "Unflagged"]) {
        const outcome = applyBatch({
            document: linkStack(),
            batch: [{ op: "add", parent: "n1", index: 0, type }],
            catalog: {
                ...linkCatalog,
                children: {
                    ...linkCatalog.children,
                    Stack: [...(linkCatalog.children["Stack"] ?? []), type],
                },
            },
        });

        expect(outcome.result).toEqual(needsName(type));
    }
});

test("the name is the first required text Prop, and only a Part that needs one asks", () => {
    /** Creates a page of one Gauge, whose Part asks for a name or not. */
    const creating = (nameRequired: boolean, label: string) => {
        const gauge = defineComponent({
            name: "Gauge",
            description: "Shows a level.",
            pattern: "static",
            parts: { root: { element: "div", nameRequired } },
            props: {
                value: { type: "number", required: true },
                label: { type: "text", required: true },
            },
            classes: {},
        });
        const gauges: PageCatalogType = {
            components: { Gauge: pageComponent(gauge) },
            children: {},
        };
        return () =>
            createPageDocument({
                type: "Gauge",
                catalog: gauges,
                props: { value: 1, label },
            });
    };

    expect(creating(true, "Level")).not.toThrow();
    expect(creating(true, " ")).toThrow("Gauge needs an accessible name");
    expect(creating(false, " ")).not.toThrow();
});
