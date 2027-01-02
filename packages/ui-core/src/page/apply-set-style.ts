/**
 * The `setStyle` Operation: Token names on the style keys a Component
 * allows. A key set to `null` is removed.
 */

import {
    ownValue,
    isPlainObject,
    isSameValue,
    setOwnValue,
} from "./json-values.js";
import {
    type BatchContextType,
    commitPatches,
    type JsonPatchType,
} from "./json-patch.js";
import { styleProblem } from "./node-rules.js";
import type { MutableNodeType } from "./page-document.js";

/**
 * Runs a `setStyle` Operation and returns the reason when any key is
 * refused, in which case no key is written.
 */
export function applySetStyle(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, not yet checked. */
    readonly record: Record<string, unknown>;
}): string | undefined {
    const { context, record } = input;
    const { document, catalog } = context;
    if (typeof record["id"] !== "string") return "setStyle needs a Node id";

    const node = ownValue(document.nodes, record["id"]);
    if (node === undefined) return `Node "${record["id"]}" was not found`;

    const component = ownValue(catalog.components, node.type);
    if (component === undefined) {
        return `Component "${node.type}" is not defined`;
    }

    const styles = record["styles"];
    if (!isPlainObject(styles)) return "styles must be an object";
    if (Object.keys(styles).length === 0) {
        return "setStyle needs at least one style key";
    }

    const next: Record<string, string> = { ...node.style };

    for (const [key, value] of Object.entries(styles)) {
        // A key the Component dropped can still be taken off the Node.
        if (value === null && Object.hasOwn(next, key)) {
            delete next[key];
            continue;
        }

        const reason = styleProblem({ catalog, component, key, value });
        if (reason !== undefined) return reason;

        if (value !== null) setOwnValue(next, key, value);
    }

    const patch = stylePatch(node, next);
    if (patch === undefined) return undefined;

    commitPatches({ context, written: [patch] });
    context.touched.add(node.id);

    return undefined;
}

/**
 * The patch that makes `next` the style of `node`, or `undefined` when it is
 * already. A style with no key is no `style` at all, and the whole object is
 * written, so undo can put the old one back.
 */
function stylePatch(
    node: MutableNodeType,
    next: Readonly<Record<string, string>>,
): JsonPatchType | undefined {
    if (isSameValue(node.style ?? {}, next)) return undefined;

    const path = `/nodes/${node.id}/style`;
    if (Object.keys(next).length === 0) return { op: "remove", path };

    return {
        op: node.style === undefined ? "add" : "replace",
        path,
        value: next,
    };
}
