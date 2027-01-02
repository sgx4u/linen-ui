/**
 * Whether a Component may sit at a place in the tree: the pattern rules of
 * every Node above it, the children its parent may hold, and the depth.
 */

import type { PatternNameType } from "../definitions/definition.type.js";
import { rejectsNested } from "../definitions/elements/element-patterns.js";
import { ownValue } from "./json-values.js";
import type { PageCatalogType, PageComponentType } from "./page-catalog.js";
import { maxPageDepth, type PageNodeType } from "./page-document.js";

/**
 * Every reason a Node of `child` may not be a direct child of the first Node of
 * `ancestorIds`: one of those Nodes rejects it as nested, and the Catalog does
 * not list it for the parent. Empty when it may.
 */
export function placeProblems(input: {
    /** The Catalog the Components come from. */
    readonly catalog: PageCatalogType;
    /** The Nodes by id. */
    readonly nodes: Readonly<Record<string, PageNodeType>>;
    /** The parent and every Node above it, from `pathToRoot`. */
    readonly ancestorIds: readonly string[];
    /** The Catalog entry of the child. */
    readonly child: PageComponentType;
}): string[] {
    const { catalog, nodes, ancestorIds, child } = input;
    const { type } = nodes[ancestorIds[0] as string] as PageNodeType;
    if (ownValue(catalog.components, type) === undefined) {
        return [`Component "${type}" is not defined`];
    }

    const { pattern } = child;
    const nested = nestingProblem({ catalog, nodes, ancestorIds, pattern });
    const problems = nested === undefined ? [] : [nested];

    const allowed = ownValue(catalog.children, type) ?? [];
    if (!allowed.includes(child.name)) {
        problems.push(`${type} cannot contain ${child.name}`);
    }

    return problems;
}

/**
 * The reason a Node of `pattern` may not sit anywhere below `ancestorIds`: one
 * of those Nodes rejects it as nested. A Node whose Component is not in the
 * Catalog is skipped.
 */
export function nestingProblem(input: {
    /** The Catalog the patterns come from. */
    readonly catalog: PageCatalogType;
    /** The Nodes by id. */
    readonly nodes: Readonly<Record<string, PageNodeType>>;
    /** The parent and every Node above it, from `pathToRoot`. */
    readonly ancestorIds: readonly string[];
    /** The element pattern of the Node placed below. */
    readonly pattern: PatternNameType;
}): string | undefined {
    const { catalog, nodes, ancestorIds, pattern } = input;
    const rejected = ancestorIds.some((id) => {
        const { type } = nodes[id] as PageNodeType;
        const component = ownValue(catalog.components, type);
        return (
            component !== undefined && rejectsNested(component.pattern, pattern)
        );
    });

    return rejected ? "interactive Nodes cannot be nested" : undefined;
}

/**
 * The reason a tree of `levels` levels is not a Page document, or
 * `undefined` when it has at most `maxPageDepth`.
 */
export function depthProblem(levels: number): string | undefined {
    return levels <= maxPageDepth
        ? undefined
        : `a page cannot be more than ${maxPageDepth} levels deep`;
}
