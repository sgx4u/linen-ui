/**
 * Applies a Batch of add, update, remove, move and setStyle.
 * Validation runs against the document as each earlier Operation would
 * have left it. Any failure returns the caller's document unchanged.
 * Each Operation lives in its own `apply-*.ts` file.
 */

import type { OriginType } from "../behaviors/change-pipeline.js";
import { applyAdd } from "./apply-add.js";
import { applyMove } from "./apply-move.js";
import { applyRemove } from "./apply-remove.js";
import { applySetStyle } from "./apply-set-style.js";
import { applyUpdate } from "./apply-update.js";
import { catalogProblem } from "./check-catalog.js";
import { headingWarnings } from "./heading-warnings.js";
import { historyProblem, type PageHistoryType } from "./history.js";
import { ownValue, isPlainObject, isSameValue } from "./json-values.js";
import type { BatchContextType } from "./json-patch.js";
import { defaultIdGenerator } from "./node-ids.js";
import type { PageCatalogType } from "./page-catalog.js";
import {
    copyDocument,
    readParentIds,
    type MutableDocumentType,
    type PageDocumentType,
    type PageNodeType,
} from "./page-document.js";

/** The result of a Batch whose Operations all passed. */
export type AppliedBatchType = {
    /** Always `true`, which tells it apart from a rejection. */
    readonly ok: true;
    /**
     * What differs from the document before the Batch, by Node id: the names
     * of the Props and style keys that differ, and `children` for a changed
     * child list. A Node that is new or has another type lists the Props and
     * style keys it has now, and `children` when it has any. A removed Node
     * lists the Props it had. A Node's list is empty when there is no name to
     * give, as for a Node that only moved; a sibling the Batch did not write to
     * has no entry when it shifts. The record is empty when the Batch changed
     * nothing.
     */
    readonly changed: Readonly<Record<string, readonly string[]>>;
    /**
     * Skipped heading levels in the whole document. They do not reject the
     * Batch. Only a Component whose Definition has a `heading` counts, such as
     * Text, Card or Dialog. The headings inside a Dialog are read apart from
     * the page around it.
     */
    readonly warnings: readonly string[];
};

/** The result of a Batch that was refused, so that none of it is applied. */
export type RejectedBatchType = {
    /** Always `false`, which tells it apart from an applied Batch. */
    readonly ok: false;
    /**
     * The position in the Batch, from 0, of the Operation that failed. It is
     * also 0 when the failure is not in one Operation, such as an invalid
     * document.
     */
    readonly operation: number;
    /** Why it was refused, as a sentence a model or a person can act on. */
    readonly reason: string;
};

/** What `applyBatch` returns. */
export type BatchOutcomeType = {
    /**
     * The changed document, or the given one itself when the Batch is rejected
     * or changes nothing.
     */
    readonly document: PageDocumentType;
    /** Whether the Batch was applied, with what it changed or why not. */
    readonly result: AppliedBatchType | RejectedBatchType;
    /**
     * The history to keep. It is there for an applied Batch that was given a
     * `history` and an `origin`, and for a rejected one that was given a
     * `history`, which it repeats unchanged.
     */
    readonly history?: PageHistoryType;
};

/** The one argument of `applyBatch`: a Batch, and how it is checked and recorded. */
export type ApplyBatchInputType = {
    /** The Page document to change. It is not mutated. */
    readonly document: PageDocumentType;
    /**
     * The list of Operations, untrusted: anything that is not a list is
     * rejected.
     */
    readonly batch: unknown;
    /** The Components the Batch is checked against. */
    readonly catalog: PageCatalogType;
    /**
     * Gives the id of a Node that `add` creates without one: a letter, then
     * letters and digits, at most 64 characters.
     * @defaultValue `n` + number ids that count on from the document
     */
    readonly generateId?: () => string;
    /**
     * The undo and redo stacks to record the Batch in. It goes together with
     * `origin`: one without the other rejects the Batch.
     * @defaultValue nothing is recorded
     */
    readonly history?: PageHistoryType;
    /**
     * Who made the Batch: `"user"`, `"agent"` or `"editor"`. It goes together
     * with `history`.
     * @defaultValue nothing is recorded
     */
    readonly origin?: OriginType;
};

/**
 * Applies a list of Operations to a Page document, all of them or none.
 *
 * The Operations run in order, each checked against the document as the
 * earlier ones leave it. The given document is never mutated. A rejected
 * Batch returns it with the position of the failing Operation and the
 * reason, and nothing is thrown for a bad document, Batch or history. A
 * Batch that changes nothing returns the given document and adds no undo
 * step. A recorded Batch that changes the document clears the redo stack
 * and drops the oldest undo steps past the limit.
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
 * const { document, result } = applyBatch({
 *     document: page,
 *     catalog,
 *     batch: [{ op: "add", parent: page.root, index: 0, type: "Stack" }],
 * })
 * // result.ok is true and document.nodes has "n1" and "n2"
 * @see {@link createPageDocument} Creates the document a Batch changes.
 * @see {@link undoBatch} Takes back a recorded Batch.
 * @see {@link pageCatalog} Builds the catalog from Definitions.
 */
export function applyBatch(input: ApplyBatchInputType): BatchOutcomeType {
    const { document, batch } = input;
    // The copy is plain data, so what is checked is what is changed.
    const copy = copyDocument(document);
    const parentsBefore = readParentIds(copy);
    if (typeof parentsBefore === "string") {
        return rejectedOutcome(input, parentsBefore);
    }

    if (!Array.isArray(batch)) {
        return rejectedOutcome(input, "a Batch must be a list of Operations");
    }

    const catalogReason = catalogProblem(input.catalog);
    if (catalogReason !== undefined) {
        return rejectedOutcome(input, catalogReason);
    }

    const recorded = historyToRecordIn(input);
    if (typeof recorded === "string") {
        return rejectedOutcome(input, recorded);
    }

    const working = copy as MutableDocumentType;
    const context: BatchContextType = {
        document: working,
        catalog: input.catalog,
        generateId:
            input.generateId ??
            defaultIdGenerator({ before: document, target: working }),
        touched: new Set(),
        patches: [],
        inverse: [],
        parents: new Map(parentsBefore),
    };

    for (let index = 0; index < batch.length; index += 1) {
        const reason = reasonOrError(() =>
            applyOperation({ context, value: batch[index] }),
        );

        if (reason !== undefined) {
            return rejectedOutcome(input, reason, index);
        }
    }

    const changed = changedNodes({ context, document, before: parentsBefore });
    const isUnchanged = Object.keys(changed).length === 0;

    return {
        document: isUnchanged ? document : working,
        result: {
            ok: true,
            changed,
            warnings: headingWarnings({
                document: working,
                catalog: input.catalog,
            }),
        },
        ...(recorded === undefined
            ? {}
            : {
                  history: isUnchanged
                      ? recorded.history
                      : addUndoStep({ recorded, context }),
              }),
    };
}

/**
 * What the Batch really changed. Each Node an Operation has written to is
 * compared whole with the Node of the same id before the Batch, so a write
 * that was written back, or a Node removed and added again as it was, is not
 * a change.
 *
 * A Node that is gone is listed with the Props it had, and one that is new or
 * has another type with its Props, style keys and `children`. A Node of the
 * same type lists the Prop and style keys whose values differ, and `children`
 * when its child list differs. A Node that only has another parent, or
 * another rank among the children its parent had before and after the Batch,
 * is listed with no key. A Batch with no entry left changed nothing.
 */
function changedNodes(input: {
    readonly context: BatchContextType;
    readonly document: PageDocumentType;
    readonly before: ReadonlyMap<string, string>;
}): Record<string, readonly string[]> {
    const { context, document, before } = input;
    const kept: Record<string, readonly string[]> = {};
    const shifts = new Map<string, Set<string>>();

    for (const id of context.touched) {
        const nodeBefore = ownValue(document.nodes, id);
        const nodeAfter = ownValue(context.document.nodes, id);
        if (nodeBefore === undefined && nodeAfter === undefined) continue;

        const parent = before.get(id);
        let moved = parent !== context.parents.get(id);
        if (!moved && parent !== undefined) {
            // The parent of a kept Node is there before and after.
            const shifted =
                shifts.get(parent) ??
                shiftedChildren(
                    (document.nodes[parent] as PageNodeType).children,
                    (context.document.nodes[parent] as PageNodeType).children,
                );
            shifts.set(parent, shifted);
            moved = shifted.has(id);
        }

        const keys = changedKeys({ nodeBefore, nodeAfter, moved });
        if (keys !== undefined) kept[id] = keys;
    }

    return kept;
}

/** The keys of one Node's entry, or `undefined` when it did not change. */
function changedKeys(input: {
    readonly nodeBefore: PageNodeType | undefined;
    readonly nodeAfter: PageNodeType | undefined;
    readonly moved: boolean;
}): string[] | undefined {
    const { nodeBefore, nodeAfter, moved } = input;
    if (nodeAfter === undefined)
        return Object.keys((nodeBefore as PageNodeType).props);

    // A Node of another type has nothing in common with the old one.
    const from = nodeBefore?.type === nodeAfter.type ? nodeBefore : undefined;
    const props = from?.props ?? {};
    const style = from?.style ?? {};
    const keys = new Set<string>();

    for (const key of [
        ...Object.keys(props),
        ...Object.keys(nodeAfter.props),
        ...Object.keys(style),
        ...Object.keys(nodeAfter.style ?? {}),
    ]) {
        if (
            !isSameValue(
                ownValue(props, key),
                ownValue(nodeAfter.props, key),
            ) ||
            ownValue(style, key) !== ownValue(nodeAfter.style ?? {}, key)
        ) {
            keys.add(key);
        }
    }
    if (!isSameValue(from?.children ?? [], nodeAfter.children))
        keys.add("children");

    return moved || !isSameValue(from, nodeAfter) ? [...keys] : undefined;
}

/** The children that keep a parent but not their rank among the shared ones. */
function shiftedChildren(
    childrenBefore: readonly string[],
    childrenAfter: readonly string[],
): Set<string> {
    const idsBefore = new Set(childrenBefore);
    const idsAfter = new Set(childrenAfter);
    const keptAfter = childrenAfter.filter((child) => idsBefore.has(child));

    return new Set(
        childrenBefore
            .filter((child) => idsAfter.has(child))
            .filter((child, at) => keptAfter[at] !== child),
    );
}

/** The reason `run` gives, or the reason it threw. */
function reasonOrError(run: () => string | undefined): string | undefined {
    try {
        return run();
    } catch (error) {
        return `the Operation failed: ${
            error instanceof Error ? error.message : String(error)
        }`;
    }
}

/**
 * What to record the Batch in: `undefined` when neither a history nor an
 * Origin is given, or the reason when only one is given or the history is not
 * valid.
 */
function historyToRecordIn({
    history,
    origin,
}: ApplyBatchInputType):
    | { readonly history: PageHistoryType; readonly origin: OriginType }
    | string
    | undefined {
    if (history === undefined && origin === undefined) return undefined;

    if (history === undefined || origin === undefined) {
        return "recording a Batch needs a history and an Origin";
    }

    return historyProblem(history) ?? { history, origin };
}

/**
 * The history after this Batch, which changed the document. A Batch
 * that changed nothing is not an undo step and keeps its redo stack.
 */
function addUndoStep(input: {
    /** The history before the Batch and the Origin of the new step. */
    readonly recorded: {
        readonly history: PageHistoryType;
        readonly origin: OriginType;
    };
    /** The finished Batch, whose patches make the new step. */
    readonly context: BatchContextType;
}): PageHistoryType {
    const { recorded, context } = input;
    const { limit, undo } = recorded.history;
    const entry = {
        origin: recorded.origin,
        forward: context.patches,
        inverse: context.inverse.reverse(),
    };

    return { limit, undo: [...undo, entry].slice(-limit), redo: [] };
}

/** A rejection, which keeps the document and the history as they were. */
function rejectedOutcome(
    { document, history }: ApplyBatchInputType,
    reason: string,
    operation = 0,
): BatchOutcomeType {
    return {
        document,
        result: { ok: false, operation, reason },
        ...(history === undefined ? {} : { history }),
    };
}

/**
 * Runs one Operation of a Batch by its `op`, and returns the reason when it
 * is refused.
 */
function applyOperation(input: {
    /** The working state of the Batch that runs the Operation. */
    readonly context: BatchContextType;
    /** The Operation as the caller sent it, of any type. */
    readonly value: unknown;
}): string | undefined {
    const { context, value } = input;
    const record = isPlainObject(value) ? value : {};
    if (record["op"] === "add") return applyAdd({ context, record });
    if (record["op"] === "update") return applyUpdate({ context, record });
    if (record["op"] === "remove") return applyRemove({ context, record });
    if (record["op"] === "move") return applyMove({ context, record });
    if (record["op"] === "setStyle") return applySetStyle({ context, record });

    return "operation is not add, update, remove, move, or setStyle";
}
