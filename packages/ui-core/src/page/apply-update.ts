/**
 * The `update` Operation: merges Prop values into a Node after the
 * merged Props pass the generated schema.
 */

import { formatJsonPointer } from "@sgx4u/json";
import { ownValue, isPlainObject, isSameValue } from "./json-values.js";
import {
    type BatchContextType,
    commitPatches,
    type JsonPatchType,
} from "./json-patch.js";
import { propsProblems } from "./node-rules.js";

/**
 * Runs an `update` Operation and returns the reason when it is refused. The
 * whole merged Props are checked, `null` removes an optional Prop or one the
 * Node still holds after its Component dropped it, and an update that changes
 * no value writes nothing.
 */
export function applyUpdate(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, not yet checked. */
    readonly record: Record<string, unknown>;
}): string | undefined {
    const { context, record } = input;
    const { document, catalog } = context;
    if (typeof record["id"] !== "string") return "update needs a Node id";

    const node = ownValue(document.nodes, record["id"]);
    if (node === undefined) return `Node "${record["id"]}" was not found`;

    const component = ownValue(catalog.components, node.type);
    if (component === undefined) {
        return `Component "${node.type}" is not defined`;
    }

    const props = record["props"];
    if (!isPlainObject(props)) return "props must be an object";

    if (Object.keys(props).length === 0)
        return "update needs at least one Prop";

    const merged = { ...node.props, ...props };

    for (const [key, value] of Object.entries(props)) {
        if (value !== null) continue;

        if (
            ownValue(component.schema.properties, key) === undefined &&
            !Object.hasOwn(node.props, key)
        ) {
            return `${component.name}.${key} is not a Prop`;
        }

        if (component.schema.required.includes(key)) {
            return `${component.name}.${key} is required and cannot be removed`;
        }

        delete merged[key];
    }

    const propsReason = propsProblems({ component, props: merged })[0];
    if (propsReason !== undefined) return propsReason;

    const written = Object.entries(props)
        .filter(([key, value]) =>
            value === null
                ? Object.hasOwn(node.props, key)
                : !isSameValue(ownValue(node.props, key), value),
        )
        .map(([key, value]): JsonPatchType => {
            const path = formatJsonPointer(["nodes", node.id, "props", key]);
            if (value === null) return { op: "remove", path };

            return {
                op: Object.hasOwn(node.props, key) ? "replace" : "add",
                path,
                // The patch is kept, so it shares no value with the caller.
                value: structuredClone(value),
            };
        });

    if (written.length === 0) return undefined;

    commitPatches({ context, written });
    context.touched.add(node.id);

    return undefined;
}
