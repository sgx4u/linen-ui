/**
 * A Page document is plain JSON: one root Node id and a map of Nodes.
 * The optional `lastId` is the highest number the default id generator has
 * given out, so a default id is never given out twice for one document. A
 * Batch that changes nothing leaves it as it was. Importing this module does
 * no work.
 */

import { catalogProblem } from "./check-catalog.js";
import { isJsonValue } from "@sgx4u/json";
import { ownValue, isPlainObject } from "./json-values.js";
import { defaultIdGenerator, nextFreeId, isNodeId } from "./node-ids.js";
import { propsProblems, withDefaults } from "./node-rules.js";
import type { PageCatalogType } from "./page-catalog.js";
import { measureTree } from "./tree.js";

/**
 * The error the page functions throw when the caller's input cannot be
 * used. A refused Batch or history step does not throw it.
 *
 * @example
 * try {
 *     createPageDocument({ type: "Stack", catalog });
 * } catch (error) {
 *     if (error instanceof PageError) console.log(error.message);
 * }
 * @see {@link createPageDocument} Throws this error.
 */
export class PageError extends Error {
    /** Takes `detail` as the message. */
    constructor(detail: string) {
        super(detail);
        this.name = "PageError";
    }
}

/** One item of a Page document. */
export type PageNodeType = {
    /**
     * The key of the Node in `nodes`: a letter, then letters and digits, at
     * most 64 characters.
     */
    readonly id: string;
    /** The name of its Component in the Catalog. */
    readonly type: string;
    /** Its Prop values, plain JSON. */
    readonly props: Readonly<Record<string, unknown>>;
    /** The ids of its child Nodes, in order. */
    readonly children: readonly string[];
    /** The Token name of each style key that is set. */
    readonly style?: Readonly<Record<string, string>>;
};

/**
 * A tree of Nodes that describes one page as plain JSON, at most 256 levels
 * deep.
 */
export type PageDocumentType = {
    /** The id of the root Node, which cannot be removed or moved. */
    readonly root: string;
    /** Every Node of the page, by id. */
    readonly nodes: Readonly<Record<string, PageNodeType>>;
    /** The highest number the default id generator has given out. */
    readonly lastId?: number;
};

/** The root Node and the Catalog of a new Page document. */
export type CreatePageInputType = {
    /** The Component name of the root. */
    readonly type: string;
    /**
     * The Props of the root.
     * @defaultValue the defaults of the Component's schema, which also fill in
     * any Prop left out
     */
    readonly props?: Readonly<Record<string, unknown>>;
    /** The Components the root is checked against. */
    readonly catalog: PageCatalogType;
    /**
     * Gives the id of the root. It is not kept for later Batches.
     * @defaultValue `n` + number ids, starting at `n1`
     */
    readonly generateId?: () => string;
};

/** The most levels a Page document may have, the root being level 1. */
export const maxPageDepth = 256;

const nodeKeys: readonly string[] = [
    "id",
    "type",
    "props",
    "children",
    "style",
];
const documentKeys: readonly string[] = ["root", "nodes", "lastId"];

/**
 * Creates a Page document whose only Node is the root.
 *
 * The Props are copied, and the schema defaults are filled in. With the
 * default ids the document records `lastId`. An error the id generator
 * throws is passed on.
 *
 * @throws {PageError} When the Catalog is not valid, the type is not in it,
 * the Props are not valid for the Component, or the id
 * generator does not return a valid new id.
 * @example
 * const page = createPageDocument({ type: "Stack", catalog })
 * // page.root is "n1"
 * @see {@link applyBatch} Changes the document.
 * @see {@link pageCatalog} Builds the Catalog from Definitions.
 */
export function createPageDocument(
    input: CreatePageInputType,
): PageDocumentType {
    const catalogReason = catalogProblem(input.catalog);
    if (catalogReason !== undefined) throw new PageError(catalogReason);

    const component = ownValue(input.catalog.components, input.type);
    if (component === undefined) {
        throw new PageError(`Component "${input.type}" is not defined`);
    }

    const props = withDefaults({
        schema: component.schema,
        props: input.props ?? {},
    });

    const reason = propsProblems({ component, props })[0];
    if (reason !== undefined) throw new PageError(reason);

    const document: MutableDocumentType = { root: "", nodes: {} };

    const id = nextFreeId({
        document,
        generateId:
            input.generateId ??
            defaultIdGenerator({ before: document, target: document }),
    });

    if (id === undefined) {
        throw new PageError("the id generator did not return a new Node id");
    }

    document.root = id;

    document.nodes[id] = {
        id,
        type: input.type,
        props: structuredClone(props),
        children: [],
    };

    return document;
}

/**
 * A copy of `document` that is plain data, or `undefined` when it cannot
 * be copied. A getter is read once, and a key that is hidden from a
 * listing is left out, so the copy is checked and never the original. Each
 * Node is copied apart, so two Nodes never share a list or an object.
 */
export function copyDocument(
    document: PageDocumentType,
): PageDocumentType | undefined {
    try {
        const nodes = Object.entries(document.nodes).map(([id, node]) => [
            id,
            structuredClone(node),
        ]);

        return {
            ...document,
            nodes: Object.fromEntries(nodes) as PageDocumentType["nodes"],
        };
    } catch {
        return undefined;
    }
}

/**
 * The parent id of every Node but the root when `document` is a tree of Nodes
 * this module can change, or the reason it is not. A stored document is
 * untrusted: it has only the keys `root`, `nodes` and the optional `lastId`,
 * a Node only `id`, `type`, `props`, `children` and `style`, every Node but
 * the root has exactly one parent, every Node is reached from the root, and
 * the tree is at most `maxPageDepth` levels deep. Props are not checked
 * against a Catalog.
 */
export function readParentIds(
    document: PageDocumentType | undefined,
): Map<string, string> | string {
    const invalid = "the Page document is not valid";
    if (!isPlainObject(document)) return invalid;
    if (typeof document.root !== "string") return invalid;
    if (!hasOnlyKeys(document, documentKeys)) return invalid;
    if (
        Object.hasOwn(document, "lastId") &&
        !(
            Number.isSafeInteger(document.lastId) &&
            (document.lastId as number) >= 0
        )
    ) {
        return invalid;
    }

    const { nodes } = document;
    if (!isPlainObject(nodes)) return invalid;
    if (!Object.hasOwn(nodes, document.root)) return invalid;

    const parents = new Map<string, string>();
    const entries = Object.entries(nodes);

    for (const [id, node] of entries) {
        if (!isNodeId(id) || !isPlainObject(node)) return invalid;
        if (!hasOnlyKeys(node, nodeKeys)) return invalid;
        if (node.id !== id || typeof node.type !== "string") return invalid;

        if (!isPlainObject(node.props) || !areJsonProps(node.props))
            return invalid;

        if (!Array.isArray(node.children)) return invalid;

        if (Object.hasOwn(node, "style") && !isStringMap(node.style)) {
            return invalid;
        }

        for (const child of node.children) {
            if (typeof child !== "string" || !Object.hasOwn(nodes, child)) {
                return invalid;
            }

            if (child === document.root || parents.has(child)) return invalid;

            parents.set(child, id);
        }
    }

    const { count, levels } = measureTree({ nodes, root: document.root });
    if (count !== entries.length || levels > maxPageDepth) return invalid;

    return parents;
}

/** A Node of the working copy that a Batch or a history step changes. */
export type MutableNodeType = {
    /** The same as `id` of a `PageNodeType`. */
    id: string;
    /** The same as `type` of a `PageNodeType`. */
    type: string;
    /** The same as `props` of a `PageNodeType`. */
    props: Record<string, unknown>;
    /** The same as `children` of a `PageNodeType`. */
    children: string[];
    /** The same as `style` of a `PageNodeType`. */
    style?: Record<string, string>;
};

/**
 * The working copy of a Page document that a Batch or a history step
 * changes.
 */
export type MutableDocumentType = {
    /** The same as `root` of a `PageDocumentType`. */
    root: string;
    /** The same as `nodes` of a `PageDocumentType`. */
    nodes: Record<string, MutableNodeType>;
    /** The same as `lastId` of a `PageDocumentType`. */
    lastId?: number;
};

/** Whether every Prop value is JSON. */
function areJsonProps(props: Readonly<Record<string, unknown>>): boolean {
    return Object.values(props).every(isJsonValue);
}

/** Whether `value` has no listed key outside `allowed`. */
function hasOnlyKeys(value: object, allowed: readonly string[]): boolean {
    return Object.keys(value).every((key) => allowed.includes(key));
}

/** Whether `value` is an object whose values are all strings. */
function isStringMap(value: unknown): value is Record<string, string> {
    return (
        isPlainObject(value) &&
        Object.values(value).every((item) => typeof item === "string")
    );
}
