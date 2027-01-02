/**
 * Turns the changes of one script line into Page Operations and applies
 * them, and writes the answer a model reads.
 */

import type {
    ComponentDefinitionType,
    JsonSchemaPropertyType,
} from "../definitions/definition.type.js";
import { applyBatch, type AppliedBatchType } from "../page/batch.js";
import type { PageHistoryType } from "../page/history.js";
import { ownValue } from "../page/json-values.js";
import type {
    OperationType,
    RemoveOperationType,
    UpdateOperationType,
} from "../page/operations.js";
import type { PageCatalogType } from "../page/page-catalog.js";
import type { PageDocumentType, PageNodeType } from "../page/page-document.js";
import {
    agentCard,
    nodeAt,
    outlineLine,
    type DefinitionsByNameType,
} from "./outline.js";
import { holdsRows } from "./script-table.js";

/** The page a tool changes, with what it is checked against. */
export type AgentSessionType = {
    /** The Page document as it stands. */
    readonly document: PageDocumentType;
    /** The catalog each Batch is checked against. */
    readonly catalog: PageCatalogType;
    /** The Definitions the Outline and the cards are written from. */
    readonly components: readonly ComponentDefinitionType[];
    /**
     * When set, each applied Batch is recorded in it with the Origin
     * `"agent"`, so the Batch can be undone.
     */
    readonly history?: PageHistoryType;
};

/**
 * The answer of `applyScript` and of `callPageAgentTool`.
 */
export type PageChangeResultType = {
    /** The text the agent reads. */
    readonly output: string;
    /** The session after the call. A rejection keeps the same object. */
    readonly session: AgentSessionType;
    /** True when the Batch was applied. */
    readonly applied: boolean;
};

/**
 * A Node to add, with its children.
 */
export type NodeTreeType = {
    /** The name of the Component. */
    readonly type: string;
    /** The Props the script writes, by name. */
    readonly props: Record<string, unknown>;
    /** The style of a copied Node, by style key. */
    readonly style?: PageNodeType["style"];
    /** The Nodes added inside this one, in order. */
    readonly children: NodeTreeType[];
    /** The id the Node gets, which the document does not hold yet. */
    readonly id: string;
};

/**
 * A place next to, or at the end inside, the Node `anchor`.
 */
export type PlacementType = {
    /** `"into"` is the last child of `anchor`, the others its siblings. */
    readonly where: "after" | "before" | "into";
    /** The id of the Node the place is relative to. */
    readonly anchor: string;
};

/**
 * One change to Nodes the document holds, named by id.
 */
export type PageChangeType =
    | UpdateOperationType
    | RemoveOperationType
    | ({
          /** Moves one Node with its subtree. */
          readonly op: "move";
          /** The id of the Node that moves. */
          readonly id: string;
      } & PlacementType)
    | ({
          /** Adds new Nodes, side by side at one place. */
          readonly op: "add";
          /** The roots of the new subtrees, in order. */
          readonly nodes: readonly NodeTreeType[];
      } & PlacementType);

/** The child list of each Node, which each change moves on, and its parent. */
type TreeType = {
    /** The child ids of each Node, in order. */
    readonly childrenOf: Map<string, string[]>;
    /** The parent id of each Node but the root, before the changes. */
    readonly parentOf: ReadonlyMap<string, string>;
};

/**
 * Applies the `changes` of one script line to `document`, all or none. A
 * value is written as the type of its Prop: `12` on a text Prop as text,
 * `"12"` on a number Prop as a number.
 *
 * @returns The next document, and the Operations that made it.
 * @throws {Error} When the page cannot take a change. The message is the
 * reason, with the card of the Component when it is known.
 */
export function changePage(input: {
    readonly document: PageDocumentType;
    readonly catalog: PageCatalogType;
    readonly byName: DefinitionsByNameType;
    readonly changes: readonly PageChangeType[];
}): {
    readonly document: PageDocumentType;
    readonly batch: readonly OperationType[];
} {
    const { document, catalog, byName, changes } = input;
    const nodes = Object.values(document.nodes);
    const tree: TreeType = {
        childrenOf: new Map(nodes.map((node) => [node.id, [...node.children]])),
        parentOf: new Map(
            nodes.flatMap((node) =>
                node.children.map((child) => [child, node.id] as const),
            ),
        ),
    };
    const batch = changes
        .flatMap((change) => toOperations(tree, change))
        .map((operation) => withTypedProps(document, operation, catalog));
    const next = applyBatch({ document, batch, catalog });
    if (next.result.ok) return { document: next.document, batch };

    const { operation, reason } = next.result;
    const failed = batch[operation] as OperationType;
    const definition = byName.get(componentOf(document, failed));
    throw new Error(
        definition ? `${reason}\n${agentCard(definition, byName)}` : reason,
    );
}

/**
 * The answer for applied changes: the changed Outline lines in page
 * order, however many there are, then any warnings. A new Node is a changed
 * line, so the answer names every new id.
 */
export function appliedAnswer(input: {
    readonly session: AgentSessionType;
    readonly result: AppliedBatchType;
    readonly byName: DefinitionsByNameType;
}): PageChangeResultType {
    const { session, result, byName } = input;
    const { document } = session;
    const lines: string[] = [];
    /** Writes the lines of `id` and its subtree that changed, in page order. */
    const writeChanged = (id: string, depth: number): void => {
        const node = nodeAt(document, id);
        if (ownValue(result.changed, id) !== undefined) {
            lines.push(" ".repeat(depth) + outlineLine(node, byName));
        }
        for (const child of node.children) writeChanged(child, depth + 1);
    };
    writeChanged(document.root, 0);

    return {
        output: [
            `APPLIED and valid. ${lines.length} Nodes now read:`,
            ...lines,
            ...(result.warnings.length > 0
                ? [`warnings: ${JSON.stringify(result.warnings)}`]
                : []),
        ].join("\n"),
        session,
        applied: true,
    };
}

/**
 * The rejection text, with the session left as it was. A reason found after
 * every line was read, by the finished Batch or the request check, has no line.
 */
export function rejectedAnswer(input: {
    readonly session: AgentSessionType;
    readonly line?: number;
    readonly reason: string;
}): PageChangeResultType {
    const line = input.line ? `Line ${input.line}: ` : "";

    return {
        output: `REJECTED, nothing changed. ${line}${input.reason}`,
        session: input.session,
        applied: false,
    };
}

/** The Component of an Operation's Node, empty when the same line adds it. */
function componentOf(
    document: PageDocumentType,
    operation: OperationType,
): string {
    return operation.op === "add"
        ? operation.type
        : (ownValue(document.nodes, operation.id)?.type ?? "");
}

/**
 * One change as Page Operations, with `tree` moved on by it.
 */
function toOperations(tree: TreeType, change: PageChangeType): OperationType[] {
    if (change.op === "update" || change.op === "remove") return [change];
    // A moving Node leaves its parent first, so the index is without it.
    if (change.op === "move") {
        const siblings = tree.childrenOf.get(
            tree.parentOf.get(change.id) ?? "",
        );
        siblings?.splice(siblings.indexOf(change.id), 1);
    }

    const { parent, index } = resolvePlace(tree, change);
    const ids =
        change.op === "move"
            ? [change.id]
            : change.nodes.map((node) => node.id);
    (tree.childrenOf.get(parent) as string[]).splice(index, 0, ...ids);
    if (change.op === "move") {
        return [{ op: "move", id: change.id, parent, index }];
    }

    for (const id of ids) tree.childrenOf.set(id, []);
    return change.nodes.flatMap((node, position) =>
        newNodeOperations(node, parent, index + position),
    );
}

/**
 * The parent and index of a place; throws beside the root, which has no
 * parent, and beside a Node that is moving, which has left its parent.
 */
function resolvePlace(
    tree: TreeType,
    { where, anchor }: PlacementType,
): { readonly parent: string; readonly index: number } {
    if (where === "into") {
        return {
            parent: anchor,
            index: (tree.childrenOf.get(anchor) as string[]).length,
        };
    }

    const parent = tree.parentOf.get(anchor);
    if (parent === undefined) throw new Error(`"${anchor}" has no parent`);
    const at = (tree.childrenOf.get(parent) as string[]).indexOf(anchor);
    if (at < 0) throw new Error(`"${anchor}" cannot move beside itself`);

    return { parent, index: where === "after" ? at + 1 : at };
}

/** The Operations that add one new Node and its children, in page order. */
function newNodeOperations(
    node: NodeTreeType,
    parent: string,
    index: number,
): OperationType[] {
    const { type, props, style, id, children } = node;

    return [
        { op: "add", parent, index, type, props, id },
        ...(style ? [{ op: "setStyle" as const, id, styles: style }] : []),
        ...children.flatMap((child, position) =>
            newNodeOperations(child, id, position),
        ),
    ];
}

/**
 * The Operation with each Prop written as its type. Throws when new columns
 * would leave the rows of a Table, or of its copy, under other columns.
 */
function withTypedProps(
    document: PageDocumentType,
    operation: OperationType,
    catalog: PageCatalogType,
): OperationType {
    if (operation.op !== "add" && operation.op !== "update") return operation;

    const type = componentOf(document, operation);
    const properties = ownValue(catalog.components, type)?.schema.properties;
    const written = operation.props as Record<string, unknown>;
    // Only the rows of a Table have a width: its columns, with those written.
    let width: number | undefined;
    const next: PageNodeType["props"] = {
        ...ownValue(document.nodes, operation.id as string)?.props,
        ...written,
    };
    if (holdsRows(type, next)) {
        width = columnCount(next);
        const rows = next["rows"] as readonly string[] | undefined;
        // Rows no line wrote are the very list of this Node, or of the one it
        // is a copy of.
        if (
            rows?.length &&
            Object.values(document.nodes).some(
                ({ props }) =>
                    props["rows"] === rows && columnCount(props) !== width,
            )
        ) {
            throw new Error("new columns need rows too");
        }
    }
    const props = Object.entries(written)
        // A new Node has nothing to unset.
        .filter(([, value]) => operation.op === "update" || value !== null)
        .map(([key, value]) => [
            key,
            toPropValue(
                value,
                properties && ownValue(properties, key),
                key === "rows" ? width : undefined,
            ),
        ]);

    return { ...operation, props: Object.fromEntries(props) };
}

/** How many columns the Props of a Table have. */
function columnCount(props: Readonly<Record<string, unknown>>): number {
    return [props["columns"]].flat(2).length;
}

/**
 * A script value as a Prop takes it: `null` as the default when there is one,
 * a list of lists as one list, and for a Prop that is not text, a number or a
 * boolean out of its text. Any other value stays, and the page accepts or
 * refuses it. `width` is how many items each inner list has to hold, when the
 * Component sets it.
 */
function toPropValue(
    value: unknown,
    property: JsonSchemaPropertyType | undefined,
    width: number | undefined,
): unknown {
    if (value === null) return property?.default ?? null;
    if (Array.isArray(value)) {
        const lists = value.filter(Array.isArray);
        // Rows of another width as one list would move cells to other columns.
        return lists.every((row) => row.length === (width ?? lists[0]?.length))
            ? value.flat()
            : value;
    }
    if (property?.type === "string") return value;
    if (/^-?\d+(\.\d+)?$/.test(String(value))) return Number(value);
    if (value === "true" || value === "false") return value === "true";

    return value;
}
