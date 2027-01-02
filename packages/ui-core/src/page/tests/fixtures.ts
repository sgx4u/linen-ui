import { defineComponent } from "../../definitions/define-component.js";
import type {
    JsonSchemaType,
    PatternNameType,
} from "../../definitions/definition.type.js";
import { applyBatch, type BatchOutcomeType } from "../batch.js";
import type { HistoryEntryType, PageHistoryType } from "../history.js";
import type { PageCatalogType, PageComponentType } from "../page-catalog.js";
import {
    createPageDocument,
    type PageDocumentType,
    type MutableNodeType,
    type PageNodeType,
} from "../page-document.js";

/** A Props schema with these properties and required keys, valid or not. */
export function schema(
    properties: Record<string, unknown>,
    required: string[] = [],
): JsonSchemaType {
    return {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        type: "object",
        properties,
        required,
        additionalProperties: false,
    } as JsonSchemaType;
}

/** The Props schema of a Component with no Props. */
export const empty: JsonSchemaType = schema({});

/**
 * A Catalog with style keys on Stack, a named Button and a Heading with six
 * levels.
 */
export const catalog: PageCatalogType = {
    components: {
        Stack: {
            name: "Stack",
            pattern: "static",
            parts: [{}],
            schema: empty,
            styles: ["gap", "color"],
        },
        Button: {
            name: "Button",
            pattern: "button",
            parts: [{ nameRequired: true }],
            schema: schema({ label: { type: "string" } }, ["label"]),
        },
        Heading: {
            name: "Heading",
            pattern: "static",
            parts: [{}],
            schema: schema({ level: { type: "string" } }),
            heading: {
                prop: "level",
                levels: { "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6 },
            },
        },
        Note: {
            name: "Note",
            pattern: "static",
            parts: [{}],
            schema: empty,
        },
        Frame: {
            name: "Frame",
            pattern: "static",
            parts: [{}],
            schema: empty,
        },
    },
    children: {
        Stack: ["Stack", "Button", "Heading", "Frame"],
        Button: ["Button"],
        Frame: ["Button"],
    },
};

/**
 * A Catalog entry with one Part, which requires an accessible name when
 * `nameRequired` is `true`.
 */
function component(
    name: string,
    pattern: PatternNameType,
    schema: JsonSchemaType,
    nameRequired = false,
): PageComponentType {
    return {
        name,
        pattern,
        parts: [{ nameRequired }],
        schema,
    };
}

/**
 * A Catalog with Button and Dialog made from Definitions, and hand-written
 * entries for the cases they do not cover. Some Components have no child
 * list.
 */
export function mixedCatalog(): PageCatalogType {
    const button = defineComponent({
        name: "Button",
        description: "Starts an action.",
        pattern: "button",
        parts: {
            root: { element: "button", role: "button", nameRequired: true },
        },
        props: {
            label: { type: "text", required: true },
            disabled: { type: "boolean", default: false },
            variant: {
                type: "enum",
                values: ["primary", "outline"],
                default: "primary",
            },
            tags: { type: "text-list" },
        },
        classes: {
            variants: { variant: { primary: "a", outline: "b" } },
        },
    });

    const dialog = defineComponent({
        name: "Dialog",
        description: "Asks for a decision.",
        pattern: "dialog",
        parts: { root: { element: "div", role: "dialog", nameRequired: true } },
        props: { title: { type: "text", required: true } },
        classes: {},
    });

    return {
        components: {
            Stack: component("Stack", "static", empty),
            Button: button,
            Dialog: dialog,
            PricingTier: component("PricingTier", "static", {
                ...empty,
                properties: { highlighted: { type: "boolean" } },
            }),
            Heading: component(
                "Heading",
                "static",
                {
                    ...empty,
                    properties: {
                        tone: { type: "string", enum: ["calm"] },
                        text: { type: "string" },
                    },
                    required: ["tone", "text"],
                },
                true,
            ),
            Gap: component(
                "Gap",
                "static",
                { ...empty, required: ["missing"] },
                true,
            ),
            Note: component("Note", "static", {
                ...empty,
                properties: { body: { type: "string" } },
            }),
            Frame: component("Frame", "static", empty),
        },
        children: {
            Stack: [
                "Button",
                "Dialog",
                "PricingTier",
                "Heading",
                "Gap",
                "Stack",
                "Frame",
            ],
            Dialog: ["Button", "PricingTier"],
            Button: ["Button", "Dialog"],
        },
    };
}

/** The history of an outcome, and throws when it has none. */
export function historyOf(outcome: {
    /** The history a Batch or step returned. */
    readonly history?: PageHistoryType;
}): PageHistoryType {
    if (outcome.history === undefined) throw new Error("missing history");
    return outcome.history;
}

/** A new Page document whose root is an empty Stack with the id `n1`. */
export function stack(): PageDocumentType {
    return createPageDocument({ type: "Stack", catalog });
}

/** A root with the Stacks `a` and `b`, and the Stack `c` under `a`. */
export function withChildren(): PageDocumentType {
    const root = stack();

    const added = applyBatch({
        document: root,
        batch: [
            { op: "add", parent: "n1", index: 0, type: "Stack", id: "a" },
            { op: "add", parent: "n1", index: 1, type: "Stack", id: "b" },
            { op: "add", parent: "a", index: 0, type: "Stack", id: "c" },
        ],
        catalog,
    });

    return added.document;
}

/** A history entry built from values that need not be valid. */
export function entry(input: {
    readonly forward?: unknown;
    readonly inverse?: unknown;
    readonly origin?: unknown;
}): HistoryEntryType {
    return {
        origin: "user",
        forward: [],
        inverse: [],
        ...input,
    } as HistoryEntryType;
}

/** A history whose one undo step has these inverse patches. */
export function undoing(inverse: unknown): PageHistoryType {
    return { limit: 5, undo: [entry({ inverse })], redo: [] };
}

/** A Stack Node with these child ids. */
export function node(id: string, children: string[] = []): MutableNodeType {
    return { id, type: "Stack", props: {}, children };
}

/**
 * A Catalog of one Component, `S`, with a text Prop, a list Prop and two style
 * keys, one of them named `__proto__`.
 */
export const oneCatalog: PageCatalogType = {
    components: {
        S: {
            name: "S",
            pattern: "static",
            parts: [{}],
            styles: ["bg", "__proto__"],
            schema: schema({
                a: { type: "string" },
                tags: { type: "array", items: { type: "string" } },
            }),
        },
    },
    children: { S: ["S"] },
    tokens: ["c.a"],
};

/** A new Page document whose root is the Component `S`. */
export function onePage(): PageDocumentType {
    return createPageDocument({ type: "S", catalog: oneCatalog });
}

/** A root Stack holding the Buttons `b` and `c`. */
export function buttons(): PageDocumentType {
    return applyBatch({
        document: stack(),
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                props: { label: "A" },
                id: "b",
            },
            {
                op: "add",
                parent: "n1",
                index: 1,
                type: "Button",
                props: { label: "B" },
                id: "c",
            },
        ],
        catalog,
    }).document;
}

/**
 * A Catalog with style keys on Stack and Frame and a list of Tokens. Every
 * Component may hold the others.
 */
export const styledCatalog = {
    components: {
        Stack: {
            name: "Stack",
            pattern: "static",
            parts: [{}],
            schema: schema({
                label: { type: "string" },
                tag: { type: "string" },
            }),
            styles: ["gap", "color"],
        },
        Frame: {
            name: "Frame",
            pattern: "static",
            parts: [{}],
            schema: schema({}),
            styles: ["gap"],
        },
        Other: {
            name: "Other",
            pattern: "static",
            parts: [{}],
            schema: schema({}),
        },
    },
    children: {
        Stack: ["Stack", "Frame", "Other"],
        Frame: ["Stack", "Frame", "Other"],
        Other: ["Stack", "Frame"],
    },
    tokens: ["color.red", "color.blue", "space.one"],
} as unknown as PageCatalogType;

/** An add of a Stack as the first child of `n1`. */
export const addStack = { op: "add", parent: "n1", index: 0, type: "Stack" };

/**
 * Applies `batch`, of any type, with the test Catalog. With a history it is
 * recorded as a `user` step.
 */
export function runBatch(
    document: PageDocumentType,
    batch: unknown,
    history?: PageHistoryType,
): BatchOutcomeType {
    return applyBatch({
        document,
        catalog,
        batch,
        ...(history === undefined ? {} : { history, origin: "user" as const }),
    });
}

/** A chain `s0` > `s1` > … with `length` Nodes. */
export function chain(length: number): PageDocumentType {
    const nodes: Record<string, ReturnType<typeof node>> = {};

    for (let index = 0; index < length; index += 1) {
        nodes[`s${index}`] = node(
            `s${index}`,
            index + 1 < length ? [`s${index + 1}`] : [],
        );
    }

    return { root: "s0", nodes };
}

/** A root with the two children `p` and `q`. */
export function twoChildren(): PageDocumentType {
    const outcome = applyBatch({
        document: createPageDocument({ type: "S", catalog: oneCatalog }),
        catalog: oneCatalog,
        batch: [
            { op: "add", parent: "n1", type: "S", index: 0, id: "p" },
            { op: "add", parent: "n1", type: "S", index: 1, id: "q" },
        ],
    });
    return outcome.document;
}

/** A Node of this type with no children. */
export const nodeOf = (
    id: string,
    type: string,
    props: Record<string, unknown> = {},
): PageNodeType => ({
    id,
    type,
    props,
    children: [],
});

/** A list of three with only the middle item set. */
export function sparse(): unknown[] {
    const list = new Array<unknown>(3);
    list[1] = "a";
    return list;
}

/**
 * A stored page whose Node `old` breaks the catalog in every way: its Props,
 * its style, its place, and a child of an unknown Component. `t` is fine.
 */
export const outdated: PageDocumentType = {
    root: "n1",
    nodes: {
        n1: { ...nodeOf("n1", "Stack"), children: ["f", "t", "gone"] },
        f: { ...nodeOf("f", "Frame"), children: ["old"] },
        old: {
            ...nodeOf("old", "Stack", { dropped: "x" }),
            style: { shadow: "space.1" },
        },
        t: nodeOf("t", "Heading", { level: "1" }),
        gone: { ...nodeOf("gone", "Retired"), children: ["inside"] },
        inside: nodeOf("inside", "Stack"),
    },
};
