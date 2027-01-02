/**
 * The `move` Operation: re-parents a Node, keeping its id. A Node
 * cannot move into its own subtree.
 */

import { isNumberAllowed } from "../definitions/prop-rules.js";
import { ownValue } from "./json-values.js";
import { type BatchContextType, commitPatches } from "./json-patch.js";
import type { MutableNodeType } from "./page-document.js";
import { depthProblem, nestingProblem, placeProblems } from "./place-rules.js";
import { subtreeIds, measureTree, pathToRoot } from "./tree.js";

/**
 * Runs a `move` Operation and returns the reason when it is refused.
 * `index` counts the children after the Node has left its old parent, and a
 * move to the same place writes nothing.
 */
export function applyMove(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, not yet checked. */
    readonly record: Record<string, unknown>;
}): string | undefined {
    const { context, record } = input;
    const { document, catalog, parents } = context;
    if (typeof record["id"] !== "string") return "move needs a Node id";

    if (record["id"] === document.root) {
        return "the root Node cannot be moved";
    }

    const node = ownValue(document.nodes, record["id"]);
    if (node === undefined) return `Node "${record["id"]}" was not found`;

    if (typeof record["parent"] !== "string") {
        return "move needs a parent Node id";
    }

    const parent = ownValue(document.nodes, record["parent"]);
    if (parent === undefined) return `Node "${record["parent"]}" was not found`;

    const index = record["index"];
    if (!isNumberAllowed(index, { min: 0, whole: true })) {
        return "index must be a whole number from 0";
    }

    const ancestorIds = pathToRoot(parents, parent.id);
    if (ancestorIds.includes(node.id)) {
        return "a Node cannot move into its own subtree";
    }

    const oldParent = parents.get(node.id) as string;
    const room = parent.children.length - (oldParent === parent.id ? 1 : 0);
    if (index > room) return `index ${index} is outside 0..${room}`;

    if (oldParent !== parent.id) {
        const child = ownValue(catalog.components, node.type);
        if (child === undefined) {
            return `Component "${node.type}" is not defined`;
        }

        const [place] = placeProblems({
            catalog,
            nodes: document.nodes,
            ancestorIds,
            child,
        });
        if (place !== undefined) return place;

        // The rule reads only the pattern, so each pattern is checked once.
        const patterns = new Set(
            subtreeIds({ document, id: node.id }).map((id) => {
                const { type } = document.nodes[id] as MutableNodeType;
                return ownValue(catalog.components, type)?.pattern;
            }),
        );
        for (const pattern of patterns) {
            if (pattern === undefined) continue;

            const nested = nestingProblem({
                catalog,
                nodes: document.nodes,
                ancestorIds,
                pattern,
            });
            if (nested !== undefined) return nested;
        }

        const { levels } = measureTree({
            nodes: document.nodes,
            root: node.id,
        });
        const tooDeep = depthProblem(ancestorIds.length + levels);
        if (tooDeep !== undefined) return tooDeep;
    }

    const oldIndex = (
        document.nodes[oldParent] as MutableNodeType
    ).children.indexOf(node.id);
    if (oldParent === parent.id && oldIndex === index) return undefined;

    commitPatches({
        context,
        written: [
            {
                op: "remove",
                path: `/nodes/${oldParent}/children/${oldIndex}`,
            },
            {
                op: "add",
                path: `/nodes/${parent.id}/children/${index}`,
                value: node.id,
            },
        ],
    });

    parents.set(node.id, parent.id);
    context.touched.add(node.id).add(oldParent).add(parent.id);

    return undefined;
}
