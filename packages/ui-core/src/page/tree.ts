/** Walks through the tree of Nodes: down a subtree, and up to the root. */

import { ownValue } from "./json-values.js";
import type { PageNodeType } from "./page-document.js";

/**
 * `id` and every Node below it, parents before children and siblings in
 * order. Each id once, and an id with no Node is listed without children.
 */
export function subtreeIds(input: {
    /** Holds the Nodes by id. */
    readonly document: {
        readonly nodes: Readonly<
            Record<string, { readonly children: readonly string[] }>
        >;
    };
    /** The Node the subtree starts at. */
    readonly id: string;
}): string[] {
    const { document, id } = input;
    const ids: string[] = [];
    const seen = new Set<string>();
    const pending = [id];

    for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
        if (seen.has(next)) continue;

        seen.add(next);
        ids.push(next);

        const children = ownValue(document.nodes, next)?.children ?? [];
        for (const child of [...children].reverse()) pending.push(child);
    }

    return ids;
}

/**
 * How many Nodes a walk from `root` reaches, and how many levels deep it
 * goes, the root being level 1. Every child has one parent, so no Node is
 * reached twice. The walk is iterative, so a deep chain cannot overflow the
 * stack.
 */
export function measureTree(input: {
    /** The Nodes by id, holding every listed child. */
    readonly nodes: Readonly<Record<string, PageNodeType>>;
    /** The id the walk starts at. */
    readonly root: string;
}): { readonly count: number; readonly levels: number } {
    const { nodes, root } = input;
    const pending = [{ id: root, level: 1 }];
    let count = 0;
    let levels = 0;

    for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
        count += 1;
        levels = Math.max(levels, next.level);

        for (const child of (nodes[next.id] as PageNodeType).children) {
            pending.push({ id: child, level: next.level + 1 });
        }
    }

    return { count, levels };
}

/** `id` and every Node above it in a valid tree, up to the root. */
export function pathToRoot(
    parents: ReadonlyMap<string, string>,
    id: string,
): string[] {
    const ids: string[] = [];

    for (
        let next: string | undefined = id;
        next !== undefined;
        next = parents.get(next)
    ) {
        ids.push(next);
    }

    return ids;
}
