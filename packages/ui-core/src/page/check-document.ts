/**
 * Checks a whole Page document against a catalog with the rules a
 * Batch enforces one Operation at a time. History uses it for what a step
 * changes, because undo and redo write a document without a Batch.
 */

import { catalogProblem } from "./check-catalog.js";
import { ownValue } from "./json-values.js";
import { styleProblem, propsProblems } from "./node-rules.js";
import type { PageCatalogType } from "./page-catalog.js";
import {
    readParentIds,
    type PageDocumentType,
    type PageNodeType,
} from "./page-document.js";
import { placeProblems } from "./place-rules.js";
import { pathToRoot } from "./tree.js";

/**
 * Finds the first way a Page document breaks a catalog.
 *
 * Every Node has to have a known type, valid Props with its accessible
 * name, only style keys its Component allows, with Token names, a parent
 * that may contain it, and no ancestor that rejects it as a nested
 * interactive Node. A catalog that is not valid, or a document that is not
 * a valid tree, gives that reason instead.
 *
 * @returns `undefined` when the document is allowed, otherwise the reason.
 *
 * @example
 * const problem = pageDocumentProblem({ document: stored, catalog })
 * if (problem !== undefined) console.warn(problem)
 * @see {@link applyBatch} Enforces the same rules one Operation at a time.
 * @see {@link pageCatalog} Builds the catalog from Definitions.
 */
export function pageDocumentProblem(input: {
    /** The Page document to check. It is not mutated. */
    readonly document: PageDocumentType;
    /** The Components the document may hold. */
    readonly catalog: PageCatalogType;
}): string | undefined {
    const { document, catalog } = input;
    const catalogReason = catalogProblem(catalog);
    if (catalogReason !== undefined) return catalogReason;

    const parents = readParentIds(document);
    if (typeof parents === "string") return parents;

    return nodesProblem({ after: { document, parents }, catalog });
}

/** A Page document that is a valid tree, and the parent id of every Node but the root. */
type PageTreeType = {
    readonly document: PageDocumentType;
    readonly parents: ReadonlyMap<string, string>;
};

/**
 * The check of `pageDocumentProblem` for a document that is a valid tree and a
 * Catalog that is valid. With `before`, a problem that the Node of the same id
 * already had on that page is not a reason.
 */
export function nodesProblem(input: {
    /** The page to check. */
    readonly after: PageTreeType;
    /**
     * The page as it was.
     * @defaultValue every problem is a reason
     */
    readonly before?: PageTreeType;
    /** The Components the document may hold. */
    readonly catalog: PageCatalogType;
}): string | undefined {
    const { after, before, catalog } = input;

    for (const node of Object.values(after.document.nodes)) {
        const problems = nodeProblems({ page: after, node, catalog });
        if (problems.length === 0) continue;

        const old = ownValue(before?.document.nodes ?? {}, node.id);
        const known =
            before === undefined || old === undefined
                ? []
                : nodeProblems({ page: before, node: old, catalog });
        const added = problems.find((problem) => !known.includes(problem));
        if (added !== undefined) return added;
    }

    return undefined;
}

/** Every way `node` breaks the Catalog: its type, Props, style and place. */
function nodeProblems(input: {
    /** The page that holds the Node. */
    readonly page: PageTreeType;
    readonly node: PageNodeType;
    readonly catalog: PageCatalogType;
}): string[] {
    const { page, node, catalog } = input;
    const component = ownValue(catalog.components, node.type);
    if (component === undefined) {
        return [`Component "${node.type}" is not defined`];
    }

    const problems = propsProblems({ component, props: node.props });

    for (const [key, value] of Object.entries(node.style ?? {})) {
        const style = styleProblem({ catalog, component, key, value });
        if (style !== undefined) problems.push(style);
    }

    const parentId = page.parents.get(node.id);
    if (parentId === undefined) return problems;

    return problems.concat(
        placeProblems({
            catalog,
            nodes: page.document.nodes,
            ancestorIds: pathToRoot(page.parents, parentId),
            child: component,
        }),
    );
}
