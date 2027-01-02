/**
 * The RFC 6902 JSON Patch each Operation is written as. It is the internal
 * form of a Batch, which undo and redo store and apply.
 */

import { parseJsonPointer } from "@sgx4u/json";
import { setOwnValue } from "./json-values.js";
import { isNodeId } from "./node-ids.js";
import type { PageCatalogType } from "./page-catalog.js";
import type { MutableDocumentType } from "./page-document.js";

/**
 * One RFC 6902 step of the internal form of a Batch: add, replace or remove
 * at a JSON Pointer path.
 */
export type JsonPatchType =
    | {
          /** Puts a value in: inserts at an array index, or sets a key. */
          readonly op: "add";
          /** JSON Pointer to the place the value takes. */
          readonly path: string;
          /** The value put there. */
          readonly value: unknown;
      }
    | {
          /** Puts a value in place of what `path` holds. */
          readonly op: "replace";
          /** JSON Pointer to the value that is replaced. */
          readonly path: string;
          /** The value put in its place. */
          readonly value: unknown;
      }
    | {
          /** Deletes what `path` holds. */
          readonly op: "remove";
          /** JSON Pointer to the value that is deleted. */
          readonly path: string;
      };

/** What one Batch carries from Operation to Operation. */
export type BatchContextType = {
    /** The working copy of the Page document. */
    readonly document: MutableDocumentType;
    /** The Components the Batch is checked against. */
    readonly catalog: PageCatalogType;
    /** Gives the candidate id of an added Node that names none. */
    readonly generateId: () => string;
    /** The id of every Node an Operation has written to. */
    readonly touched: Set<string>;
    /** Every patch written so far, in order. */
    readonly patches: JsonPatchType[];
    /** The inverse of each patch, in the same order. */
    readonly inverse: JsonPatchType[];
    /**
     * The parent id of every Node but the root, kept true to the working copy.
     */
    readonly parents: Map<string, string>;
};

/**
 * Applies the patches of one Operation to the working copy and adds them to
 * the Batch, each with its inverse, read from the document as it stands just
 * before the patch.
 */
export function commitPatches(input: {
    /** The Batch whose document and patch lists are written. */
    readonly context: BatchContextType;
    /** The patches of one Operation, in the order they apply. */
    readonly written: readonly JsonPatchType[];
}): void {
    const { context, written } = input;
    const { document: target, patches, inverse } = context;

    for (const patch of written) {
        inverse.push(invertPatch({ target, patch }));
        applyPatch({ target, patch });
        patches.push(patch);
    }
}

/**
 * Applies RFC 6902 add, remove and replace to the working copy, never the
 * caller's document. Paths use `~0` and `~1` escapes, the `-` array token
 * is not supported, and each value is copied in, so a patch can be applied
 * again. The patches before a failing one stay applied.
 *
 * @throws {Error} When a path does not exist, or an array index is not a JSON
 * Patch index.
 */
export function applyJsonPatch(input: {
    /** The document the patches are applied to, which is changed. */
    readonly target: MutableDocumentType;
    /** The patches, in the order they apply. */
    readonly patches: readonly JsonPatchType[];
}): void {
    const { target, patches } = input;
    for (const patch of patches) applyPatch({ target, patch });
}

/**
 * Whether `path` is one a Batch writes: a whole Node, one Prop of a
 * Node, its whole `style`, or one place in its child list. No other part of
 * the document, such as `root`, can be named by a patch.
 */
export function isBatchPath(path: string): boolean {
    const [head, id, field, key, ...rest] = parseJsonPointer(path) ?? [];
    if (head !== "nodes" || !isNodeId(id)) return false;
    if (field === undefined) return true;
    if (rest.length > 0) return false;

    if (field === "style") return key === undefined;

    return key !== undefined && (field === "props" || field === "children");
}

/**
 * The object or array that holds the last token of `path`, and that token.
 * It throws when there is no such place.
 */
function findPlace(input: {
    /** The document the path is read in. */
    readonly target: MutableDocumentType;
    /** A JSON Pointer to the place. */
    readonly path: string;
}): { readonly parent: Record<string, unknown>; readonly key: string } {
    const { target, path } = input;
    const tokens = parseJsonPointer(path);
    const key = tokens?.pop();
    if (tokens === undefined || key === undefined) throw missingPathError(path);

    let parent: unknown = target;

    for (const token of tokens) {
        if (!Object.hasOwn(parent as object, token))
            throw missingPathError(path);
        parent = (parent as Record<string, unknown>)[token];
    }

    return { parent: parent as Record<string, unknown>, key };
}

/**
 * The patch that takes `patch` back, read before `patch` is applied. An
 * Operation adds only where nothing is, so an `add` is taken back by a
 * `remove`.
 */
function invertPatch(input: {
    /** The document as it stands before the patch. */
    readonly target: MutableDocumentType;
    /** The patch to invert. */
    readonly patch: JsonPatchType;
}): JsonPatchType {
    const { target, patch } = input;
    const { op, path } = patch;
    if (op === "add") return { op: "remove", path };

    const { parent, key } = findPlace({ target, path });
    return {
        op: op === "remove" ? "add" : "replace",
        path,
        value: parent[key],
    };
}

/**
 * Applies one patch to `target`, and throws when its path does not exist. In
 * an array `add` inserts and `remove` closes the gap.
 */
function applyPatch(input: {
    /** The document to change. */
    readonly target: MutableDocumentType;
    /** The patch to apply. */
    readonly patch: JsonPatchType;
}): void {
    const { target, patch } = input;
    const { parent, key } = findPlace({ target, path: patch.path });
    const adds = patch.op === "add";

    if (Array.isArray(parent)) {
        const index = Number(key);
        // An index has no leading zeros, and `add` may name the end.
        const fits =
            /^(0|[1-9][0-9]*)$/.test(key) &&
            index < parent.length + (adds ? 1 : 0);
        if (!fits) throw missingPathError(patch.path);

        const values =
            patch.op === "remove" ? [] : [structuredClone(patch.value)];
        parent.splice(index, adds ? 0 : 1, ...values);
        return;
    }

    if (!adds && !Object.hasOwn(parent, key))
        throw missingPathError(patch.path);

    if (patch.op === "remove") delete parent[key];
    else setOwnValue(parent, key, structuredClone(patch.value));
}

/** The error of a path that names no place in the document. */
function missingPathError(path: string): Error {
    return new Error(`JSON Patch path "${path}" does not exist.`);
}
