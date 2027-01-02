/**
 * The `add` Operation: checks it against the catalog and writes the
 * patches that put a new Node under a parent.
 */

import { isNumberAllowed } from "../definitions/prop-rules.js";
import { ownValue, isPlainObject, describeValue } from "./json-values.js";
import { type BatchContextType, commitPatches } from "./json-patch.js";
import { nextFreeId, isNodeId } from "./node-ids.js";
import { propsProblems, withDefaults } from "./node-rules.js";
import { depthProblem, placeProblems } from "./place-rules.js";
import { pathToRoot } from "./tree.js";

/**
 * Runs an `add` Operation on the working copy, filling in the schema
 * defaults, and returns the reason when it is refused, in which case
 * nothing is written.
 */
export function applyAdd(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, not yet checked. */
    readonly record: Record<string, unknown>;
}): string | undefined {
    const { context, record } = input;
    const { document, catalog } = context;
    if (typeof record["parent"] !== "string") {
        return "add needs a parent Node id";
    }

    const parent = ownValue(document.nodes, record["parent"]);
    if (parent === undefined) return `Node "${record["parent"]}" was not found`;
    if (typeof record["type"] !== "string") return "add needs a Component type";

    const component = ownValue(catalog.components, record["type"]);
    if (component === undefined) {
        return `Component "${record["type"]}" is not defined`;
    }

    const index = record["index"];
    if (!isNumberAllowed(index, { min: 0, whole: true })) {
        return "index must be a whole number from 0";
    }

    if (index > parent.children.length) {
        return `index ${index} is outside 0..${parent.children.length}`;
    }

    const given = record["props"] === undefined ? {} : record["props"];
    if (!isPlainObject(given)) return "props must be an object";

    const props = withDefaults({ schema: component.schema, props: given });

    const propsReason = propsProblems({ component, props })[0];
    if (propsReason !== undefined) return propsReason;

    const ancestorIds = pathToRoot(context.parents, parent.id);
    const refused =
        placeProblems({
            catalog,
            nodes: document.nodes,
            ancestorIds,
            child: component,
        })[0] ?? depthProblem(ancestorIds.length + 1);
    if (refused !== undefined) return refused;

    const explicit = record["id"];
    if (explicit !== undefined && !isNodeId(explicit)) {
        return `Node id ${describeValue(explicit)} is not allowed`;
    }

    if (explicit !== undefined && Object.hasOwn(document.nodes, explicit)) {
        return `Node id "${explicit}" already exists`;
    }

    const id =
        explicit ?? nextFreeId({ document, generateId: context.generateId });
    if (id === undefined) {
        return "the id generator did not return a new Node id";
    }

    const node = { id, type: component.name, props, children: [] };

    commitPatches({
        context,
        written: [
            // The patch is kept, so it shares no value with the caller.
            {
                op: "add",
                path: `/nodes/${id}`,
                value: structuredClone(node),
            },
            {
                op: "add",
                path: `/nodes/${parent.id}/children/${index}`,
                value: id,
            },
        ],
    });

    context.parents.set(id, parent.id);
    context.touched.add(id).add(parent.id);

    return undefined;
}
