/**
 * The `remove` Operation: deletes a Node and its subtree.
 */

import { ownValue } from "./json-values.js";
import { type BatchContextType, commitPatches } from "./json-patch.js";
import type { MutableNodeType } from "./page-document.js";
import { subtreeIds } from "./tree.js";

/**
 * Runs a `remove` Operation, which deletes the Node with its whole subtree,
 * and returns the reason when it is refused.
 */
export function applyRemove(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, not yet checked. */
    readonly record: Record<string, unknown>;
}): string | undefined {
    const { context, record } = input;
    const { document, parents } = context;
    if (typeof record["id"] !== "string") return "remove needs a Node id";

    if (record["id"] === document.root)
        return "the root Node cannot be removed";

    const node = ownValue(document.nodes, record["id"]);
    if (node === undefined) return `Node "${record["id"]}" was not found`;

    const parentId = parents.get(node.id) as string;
    const siblings = (document.nodes[parentId] as MutableNodeType).children;
    const removed = subtreeIds({ document, id: node.id });

    commitPatches({
        context,
        written: [
            {
                op: "remove",
                path: `/nodes/${parentId}/children/${siblings.indexOf(node.id)}`,
            },
            ...removed.map((id) => ({
                op: "remove" as const,
                path: `/nodes/${id}`,
            })),
        ],
    });

    for (const id of removed) {
        parents.delete(id);
        context.touched.add(id);
    }
    context.touched.add(parentId);

    return undefined;
}
