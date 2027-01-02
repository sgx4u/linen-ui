/**
 * Undo and redo store the JSON Patch of a Batch and its inverse.
 * A new applied Batch clears redo. The caller chooses the limit.
 */

import type { OriginType } from "../behaviors/change-pipeline.js";
import { nodesProblem } from "./check-document.js";
import { catalogProblem } from "./check-catalog.js";
import { isPlainObject } from "./json-values.js";
import {
    applyJsonPatch,
    isBatchPath,
    type JsonPatchType,
} from "./json-patch.js";
import type { PageCatalogType } from "./page-catalog.js";
import {
    PageError,
    copyDocument,
    readParentIds,
    type MutableDocumentType,
    type PageDocumentType,
} from "./page-document.js";

const patchOperations: readonly unknown[] = ["add", "replace", "remove"];
const origins: readonly unknown[] = ["user", "agent", "editor"];
const invalid = "the history is not valid";

/** One recorded Batch in an undo or redo stack. */
export type HistoryEntryType = {
    /** Who made the Batch. */
    readonly origin: OriginType;
    /** The JSON Patch of the Batch, which redo applies. */
    readonly forward: readonly JsonPatchType[];
    /**
     * The JSON Patch that takes it back, already in the order undo applies it.
     */
    readonly inverse: readonly JsonPatchType[];
};

/** The undo and redo stacks of one Page document. */
export type PageHistoryType = {
    /**
     * The most undo steps kept, a whole number from 1. A recorded Batch drops
     * the oldest ones past it.
     */
    readonly limit: number;
    /** The Batches that can be undone, the latest last. */
    readonly undo: readonly HistoryEntryType[];
    /** The undone Batches that can be redone, the next one last. */
    readonly redo: readonly HistoryEntryType[];
};

/** What `undoBatch` and `redoBatch` return. */
export type HistoryOutcomeType = {
    /** The changed document, or the given one when the step fails. */
    readonly document: PageDocumentType;
    /** The stacks after the step, or the given ones when it fails. */
    readonly history: PageHistoryType;
    /** Whether the step was applied. */
    readonly result:
        | {
              /** The step was applied. */
              readonly ok: true;
              /** The Origin of the Batch that was undone or redone. */
              readonly origin: OriginType;
          }
        | {
              /** The step was refused, and the page is as it was. */
              readonly ok: false;
              /** Why it was refused, in words. */
              readonly reason: string;
          };
};

/**
 * Creates a history with empty undo and redo stacks.
 *
 * @throws {PageError} When `limit` is not a whole number from 1.
 * @example
 * const history = createPageHistory(100)
 * @see {@link applyBatch} Records a Batch in the history.
 * @see {@link undoBatch} Takes back the latest recorded Batch.
 */
export function createPageHistory(limit: number): PageHistoryType {
    if (!Number.isInteger(limit) || limit < 1) {
        throw new PageError("history limit must be a whole number from 1");
    }
    return { limit, undo: [], redo: [] };
}

/**
 * Takes back the latest recorded Batch of a Page document.
 *
 * The given document and history are not mutated, and the undone step moves
 * to the redo stack. A step that cannot be taken gives `ok: false` with the
 * given document and history: an empty stack, another Origin, a history or
 * document that is not valid, a patch that does not fit, or a change the
 * `catalog` does not allow. Nothing is thrown for these. The document keeps
 * its `lastId`.
 *
 * @decision With a `catalog`, a problem the page already had does not refuse
 * the step, so a person can take back an edit on a page that was stored before
 * its Components changed. A step that itself brings back something the
 * `catalog` does not allow, such as a removed Node of a dropped Component, is
 * refused.
 *
 * @example
 * const stack = defineComponent({
 *     name: "Stack",
 *     description: "Holds its children in a column.",
 *     pattern: "static",
 *     parts: { root: { element: "div" } },
 *     props: {},
 *     classes: {},
 *     children: "any",
 * })
 * const catalog = pageCatalog([stack])
 * const page = createPageDocument({ type: "Stack", catalog })
 * const added = applyBatch({
 *     document: page,
 *     catalog,
 *     batch: [{ op: "add", parent: page.root, index: 0, type: "Stack" }],
 *     history: createPageHistory(10),
 *     origin: "user",
 * })
 * if (added.history !== undefined) {
 *     const undone = undoBatch({
 *         document: added.document,
 *         history: added.history,
 *         catalog,
 *     })
 *     // undone.document holds the root Node only
 * }
 * @see {@link redoBatch} Puts the undone Batch back.
 * @see {@link createPageHistory} Creates the stacks.
 */
export function undoBatch(input: StepInputType): HistoryOutcomeType {
    return stepHistory(input, "undo");
}

/**
 * Puts back the latest undone Batch of a Page document.
 *
 * The given document and history are not mutated, and the step moves back
 * to the undo stack. It fails in the same cases as `undoBatch`, with the
 * redo stack in place of the undo stack.
 *
 * @example
 * const redone = redoBatch({
 *     document: undone.document,
 *     history: undone.history,
 *     origin: "user",
 * })
 * if (!redone.result.ok) console.warn(redone.result.reason)
 * @see {@link undoBatch} Takes a Batch back.
 * @see {@link createPageHistory} Creates the stacks.
 */
export function redoBatch(input: StepInputType): HistoryOutcomeType {
    return stepHistory(input, "redo");
}

/**
 * The reason `history` is not a history with a whole `limit` from 1 and two
 * lists, or `undefined`. The entries are not checked.
 */
export function historyProblem(history: PageHistoryType): string | undefined {
    return isPlainObject(history) &&
        Number.isInteger(history.limit) &&
        (history.limit as number) >= 1 &&
        Array.isArray(history.undo) &&
        Array.isArray(history.redo)
        ? undefined
        : invalid;
}

/** Which stack a step takes its entry from. */
type DirectionType = "undo" | "redo";

/** The one argument of `undoBatch` and `redoBatch`. */
type StepInputType = {
    /** The Page document to step. It is not mutated. */
    readonly document: PageDocumentType;
    /** The stacks to take the step from. */
    readonly history: PageHistoryType;
    /**
     * When given, the step is taken only if the entry has this Origin.
     * @defaultValue any Origin
     */
    readonly origin?: OriginType;
    /**
     * When given, a step that brings a Node a problem it did not have, by the
     * rules a Batch enforces, is refused.
     * @defaultValue only the tree is checked
     */
    readonly catalog?: PageCatalogType;
};

/**
 * Runs one undo or redo. The step is applied to a copy, and the copy is what
 * is checked.
 */
function stepHistory(
    input: StepInputType,
    direction: DirectionType,
): HistoryOutcomeType {
    const { document, history, origin, catalog } = input;
    const working = copyDocument(document) as MutableDocumentType;
    const tree = readParentIds(working);
    if (typeof tree === "string") return failedStep(input, tree);

    const broken =
        historyProblem(history) ??
        (catalog === undefined ? undefined : catalogProblem(catalog));
    if (broken !== undefined) return failedStep(input, broken);

    const stack = history[direction];
    if (stack.length === 0) {
        return failedStep(input, `there is nothing to ${direction}`);
    }

    const entry = stack[stack.length - 1] as HistoryEntryType;
    if (!isHistoryEntry(entry)) return failedStep(input, invalid);

    if (origin !== undefined && entry.origin !== origin) {
        return failedStep(input, `the latest Batch is from "${entry.origin}"`);
    }

    try {
        applyJsonPatch({
            target: working,
            patches: direction === "undo" ? entry.inverse : entry.forward,
        });
    } catch {
        return failedStep(input, "the latest Batch does not fit this document");
    }

    const notValid = "the latest Batch would leave the document not valid";
    const parents = readParentIds(working);
    if (typeof parents === "string") return failedStep(input, notValid);

    const problem =
        catalog === undefined
            ? undefined
            : nodesProblem({
                  after: { document: working, parents },
                  before: { document, parents: tree },
                  catalog,
              });
    if (problem !== undefined)
        return failedStep(input, `${notValid}: ${problem}`);

    const other = direction === "undo" ? "redo" : "undo";

    return {
        document: working,
        history: {
            ...history,
            [direction]: stack.slice(0, -1),
            [other]: [...history[other], entry],
        },
        result: { ok: true, origin: entry.origin },
    };
}

/** Whether a stored entry has an Origin and two lists of allowed patches. */
function isHistoryEntry(entry: unknown): boolean {
    return (
        isPlainObject(entry) &&
        origins.includes(entry["origin"]) &&
        areBatchPatches(entry["forward"]) &&
        areBatchPatches(entry["inverse"])
    );
}

/** Whether `patches` is a list and every one is allowed. */
function areBatchPatches(patches: unknown): boolean {
    return Array.isArray(patches) && patches.every(isBatchPatch);
}

/**
 * Whether `patch` is an add, replace or remove of a path a Batch writes,
 * with a value unless it removes.
 */
function isBatchPatch(patch: unknown): boolean {
    return (
        isPlainObject(patch) &&
        patchOperations.includes(patch["op"]) &&
        typeof patch["path"] === "string" &&
        isBatchPath(patch["path"]) &&
        (patch["op"] === "remove" || Object.hasOwn(patch, "value"))
    );
}

/** A failed step, which keeps the document and the history as they were. */
function failedStep(
    { document, history }: StepInputType,
    reason: string,
): HistoryOutcomeType {
    return { document, history, result: { ok: false, reason } };
}
