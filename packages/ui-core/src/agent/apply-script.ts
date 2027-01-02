/**
 * Reads a line script and applies it to the page. A script that cannot
 * be parsed leaves the session as it was.
 */

import { applyBatch } from "../page/batch.js";
import { isSameValue, ownValue, setOwnValue } from "../page/json-values.js";
import { withDefaults } from "../page/node-rules.js";
import type { OperationType, UpdateOperationType } from "../page/operations.js";
import type { PageCatalogType } from "../page/page-catalog.js";
import type { PageDocumentType } from "../page/page-document.js";
import { subtreeIds } from "../page/tree.js";
import {
    appliedAnswer,
    changePage,
    rejectedAnswer,
    type AgentSessionType,
    type NodeTreeType,
    type PageChangeResultType,
    type PageChangeType,
    type PlacementType,
} from "./change-page.js";
import { findEditProblems } from "./check-edit.js";
import {
    definitionsByName,
    nodeAt,
    type DefinitionsByNameType,
} from "./outline.js";
import {
    commandNames,
    readScriptLines,
    type ScriptLineType,
} from "./script-lines.js";
import { expandRepeats } from "./script-repeat.js";
import { readTableCommand } from "./script-table.js";
import {
    matchStepPattern,
    pathStepPattern,
    takeTargetId,
    takeSeveralTargetIds,
    takeTargetIds,
} from "./script-target.js";
import {
    indentOf,
    rejectLeftoverWords,
    readProps,
    splitWords,
} from "./script-text.js";

/**
 * Input of `applyScript`.
 */
export type ApplyScriptInputType = {
    /** The session whose document is changed. */
    readonly session: AgentSessionType;
    /**
     * The script from the model. A script that cannot be parsed is
     * rejected.
     */
    readonly script: string;
    /**
     * The request the script answers. When set, a script that applies is
     * rejected when a string the request quotes, which is not an id, a
     * Component name or a Prop name, is on neither page, unless the script
     * only picks other enum, number or boolean values, links or dates, or gives
     * a Node such a value that may stand for the string. Left out, nothing is
     * checked. Leave it out for the answer to a rejection, so a right edit
     * that the check refuses can still apply.
     */
    readonly request?: string;
};

/**
 * Parses `script` and applies it to the page. A target is a Node id, a
 * Component type, a match `Type[prop=value]`, or a path of those with `>`
 * between them, optionally ending in `:first` or `:last`. Later lines resolve
 * against the page as earlier lines leave it. Remarks before and after the
 * script are dropped. Values are bare words, JSON strings, JSON lists, `true`,
 * `false`, `null`, or numbers. A script that cannot be parsed returns a
 * rejection, keeps the same session, and does not throw. The resolved changes
 * are applied as one Batch.
 *
 * @returns The text, the session, and whether the Batch was applied.
 *
 * @decision A script with a remark between its lines is rejected, because
 * running a part of it would report a half-done edit as applied.
 * @decision A line that leaves the page as it was rejects the script, because
 * it is a sign that the line names another Node than the one meant.
 *
 * @example
 * applyScript({ session, script: 'set b1 label="Save"' });
 * @see {@link scriptGrammar} The grammar a model reads.
 * @see {@link pageAgentPrompt} Writes the prompt that asks for a script.
 */
export function applyScript(input: ApplyScriptInputType): PageChangeResultType {
    const { session, script, request } = input;
    const { document: before, catalog, history } = session;
    const byName = definitionsByName(session.components);
    /** The rejection for `reason`, with the session as it was. */
    const reject = (reason: string, line?: number): PageChangeResultType =>
        rejectedAnswer({ session, reason, ...(line && { line }) });
    const { lines, parted } = readScriptLines(
        script,
        byName,
        new Set(Object.keys(before.nodes)),
    );
    if (parted !== undefined || lines.length === 0) {
        return reject(
            parted === undefined
                ? "no script line was found"
                : "text above this line parts the script; write every line again without it",
            parted ?? 1,
        );
    }

    const batch: OperationType[] = [];
    const newId = createIdMaker(before);
    const moved = new Set<string>();
    // The Outline leaves defaults out, so a match on one reads them all.
    const start = withStoredDefaults(before, catalog);
    let document = start;
    for (const line of lines) {
        try {
            const changes = readCommand({
                document,
                line,
                moved,
                byName,
                newId,
            });
            const step = changePage({ document, catalog, byName, changes });
            if (step.document === document) {
                const [{ op, id }] = changes as [UpdateOperationType];
                const { type } = nodeAt(document, id);
                throw new Error(
                    `this line changes nothing: ${id} is a ${type} that ${op === "update" ? "already has those values" : "is already there"}. Check that it is the Node you mean`,
                );
            }
            document = step.document;
            for (const operation of step.batch) appendToBatch(batch, operation);
        } catch (error) {
            return reject((error as Error).message, line.number);
        }
    }

    // The lines are applied again as one Batch, so one undo takes it all back.
    const applied = applyBatch({
        document: before,
        batch,
        catalog,
        ...(history && { history, origin: "agent" }),
    });
    if (!applied.result.ok) {
        return reject(applied.result.reason);
    }

    const problems = request
        ? findEditProblems({ request, before: start, after: document, catalog })
        : [];
    if (problems.length > 0) return reject(problems.join(" "));

    return appliedAnswer({
        session: {
            ...session,
            document: applied.document,
            ...(applied.history && { history: applied.history }),
        },
        result: applied.result,
        byName,
    });
}

/** `document` with the defaults that a stored Node leaves out. */
function withStoredDefaults(
    document: PageDocumentType,
    catalog: PageCatalogType,
): PageDocumentType {
    const nodes = Object.entries(document.nodes).map(([id, node]) => {
        const schema = ownValue(catalog.components, node.type)?.schema;
        const props =
            schema === undefined
                ? node.props
                : withDefaults({ schema, props: node.props });
        return [id, { ...node, props }];
    });

    return { ...document, nodes: Object.fromEntries(nodes) };
}

/**
 * Adds `operation` to `batch`. An update that follows one of the same Node
 * joins it, so a script of many Table lines holds the rows once.
 */
function appendToBatch(batch: OperationType[], operation: OperationType): void {
    const last = batch.at(-1);
    if (
        last?.op === "update" &&
        operation.op === "update" &&
        last.id === operation.id
    ) {
        batch[batch.length - 1] = {
            ...last,
            props: { ...last.props, ...operation.props },
        };
    } else batch.push(operation);
}

/**
 * Gives the ids `a1`, `a2`, and so on, from after the highest one
 * `document` holds, where one of more than 15 digits, which a number cannot
 * hold, does not count. An id is given once in a script, also when its Node
 * is deleted again, so a later line never names another Node by it.
 */
function createIdMaker(document: PageDocumentType): () => string {
    let last = 0;
    for (const id of Object.keys(document.nodes)) {
        last = Math.max(last, Number(/^a(\d{1,15})$/.exec(id)?.[1] ?? 0));
    }

    return () => {
        last += 1;
        return `a${last}`;
    };
}

/**
 * One command as changes, or a throw when it cannot be read.
 */
function readCommand(input: {
    readonly document: PageDocumentType;
    readonly line: ScriptLineType;
    readonly moved: Set<string>;
    readonly byName: DefinitionsByNameType;
    readonly newId: () => string;
}): PageChangeType[] {
    const { document, line, moved, byName, newId } = input;
    const { text, block } = line;
    const parts = splitWords(text);
    const command = parts[0] as string;
    const rest = parts.slice(1);

    if (!commandNames.has(command)) {
        const [name] = command.split("[") as [string];
        throw new Error(
            byName.has(name)
                ? `"${name}" is a new Node: indent it under an add line`
                : `"${name}" is not a command; a line starts with ${[...commandNames].join(", ")}`,
        );
    }

    if (command === "set") {
        const ids = takeTargetIds(document, rest, pathStepPattern);
        const props = readProps(rest);
        return ids.map((id) => ({ op: "update", id, props }));
    }

    if (command === "del") {
        const ids = takeSeveralTargetIds(document, rest, () => false);
        const kept = ids.find((id) =>
            subtreeIds({ document, id })
                .slice(1)
                .some((inner) => moved.has(inner)),
        );
        if (kept !== undefined) {
            throw new Error(
                `${kept} holds Nodes this script moved; use wrap, or move them elsewhere first`,
            );
        }
        return ids.map((id) => ({ op: "remove", id }));
    }

    if (command === "move") {
        const ids = takeSeveralTargetIds(
            document,
            rest,
            (word) => isPlaceWord(word) || !rest.some(isPlaceWord),
        );
        const target = parts.slice(1, parts.length - rest.length).join(" ");
        const { where, anchor } = takePlacement(
            document,
            rest,
            `move ${target} after`,
        );
        rejectLeftoverWords(rest);
        for (const id of ids) moved.add(id);
        const order = where === "after" ? [...ids].reverse() : ids;
        return order.map((id) => ({ op: "move", id, where, anchor }));
    }

    if (command === "wrap") {
        const ids = takeSeveralTargetIds(
            document,
            rest,
            (word) => word === "as",
        );
        const siblings = Object.values(document.nodes)
            .map(({ children }) => children)
            .find((children) => ids.every((id) => children.includes(id)));
        if (ids.length > 1 && siblings === undefined) {
            throw new Error(
                `${ids.join(", ")} are in different places; write a wrap line for each place`,
            );
        }
        if (rest.shift() !== "as" || rest.length === 0) {
            throw new Error("wrap needs: wrap <target> ... as <Type> prop=value ...");
        }
        // They keep their page order, in whatever order the line names them.
        const wrapped = siblings?.filter((id) => ids.includes(id)) ?? ids;
        const type = rest.shift() as string;
        const props = readProps(rest);
        const wrapperId = newId();
        for (const id of wrapped) moved.add(id);
        return [
            {
                op: "add",
                where: "before",
                anchor: wrapped[0] as string,
                nodes: [{ type, props, id: wrapperId, children: [] }],
            },
            ...wrapped.map((id) => ({
                op: "move" as const,
                id,
                where: "into" as const,
                anchor: wrapperId,
            })),
        ];
    }

    if (command === "add") {
        const place = takePlacement(document, rest, "add into");
        // `add into a5 Card title=A`: the first Node on the add line itself, as
        // deep as that line: a line at the same indent is beside it, a deeper
        // one is inside it.
        const first = " ".repeat(line.indent) + rest.join(" ");
        const lines = rest.length === 0 ? block : [first, ...block];
        if (lines.length === 0) {
            throw new Error("add needs the new Nodes on indented lines under it");
        }

        return [
            {
                op: "add",
                ...place,
                nodes: readNewNodes(expandRepeats(lines, byName), newId),
            },
        ];
    }

    if (command === "copy") {
        const source = takeTargetId(document, rest, pathStepPattern);
        const place: PlacementType = isPlaceWord(rest[0])
            ? takePlacement(document, rest, "")
            : { where: "after", anchor: source };
        const tree = copyTree(document, source, newId);
        writeProps(tree.props, readProps(rest));
        applyCopyChanges(document, tree, block);
        return [{ op: "add", ...place, nodes: [tree] }];
    }

    return readTableCommand({ document, command, rest });
}

/** Whether `word` starts a place. */
function isPlaceWord(word: string | undefined): word is PlacementType["where"] {
    return word === "after" || word === "before" || word === "into";
}

/**
 * Reads `after`, `before` or `into` and the one Node it names. The
 * rejection writes the line again from `start`, which ends with a place.
 */
function takePlacement(
    document: PageDocumentType,
    rest: string[],
    start: string,
): PlacementType {
    const [where = ""] = rest;
    if (!isPlaceWord(where)) {
        // A word such as `to` or `onto` stands where the place word goes.
        const isOtherWord =
            /^[a-z]+$/.test(where) &&
            ownValue(document.nodes, where) === undefined;
        const anchor = rest.slice(isOtherWord ? 1 : 0).join(" ");
        throw new Error(
            `needs after, before or into, such as: ${start} ${anchor || "<target>"}`,
        );
    }
    rest.shift();

    return { where, anchor: takeTargetId(document, rest, matchStepPattern) };
}

/**
 * Nested Nodes from indented lines.
 */
function readNewNodes(
    block: readonly string[],
    newId: () => string,
): NodeTreeType[] {
    const roots: NodeTreeType[] = [];
    const stack: { depth: number; node: NodeTreeType }[] = [];

    for (const entry of block) {
        const depth = indentOf(entry);
        const parts = splitWords(entry.trim());
        const type = parts[0] as string;
        const node: NodeTreeType = {
            type,
            props: readProps(parts.slice(1)),
            children: [],
            id: newId(),
        };
        while ((stack.at(-1)?.depth ?? -1) >= depth) stack.pop();
        (stack.at(-1)?.node.children ?? roots).push(node);
        stack.push({ depth, node });
    }

    return roots;
}

/**
 * A copy of the subtree at `id`, with new ids.
 */
function copyTree(
    document: PageDocumentType,
    id: string,
    newId: () => string,
): NodeTreeType {
    const node = nodeAt(document, id);
    return {
        id: newId(),
        type: node.type,
        props: { ...node.props },
        ...(node.style && { style: node.style }),
        children: node.children.map((child) =>
            copyTree(document, child, newId),
        ),
    };
}

/** Writes each of `props` onto `target`, `__proto__` as any other name. */
function writeProps(target: object, props: Record<string, unknown>): void {
    for (const [key, value] of Object.entries(props)) {
        setOwnValue(target, key, value);
    }
}

/** The Nodes of `tree` as a page holds them, with the same Props objects. */
function pageNodes(tree: NodeTreeType): PageDocumentType["nodes"][string][] {
    const { id, type, props, children } = tree;

    return [
        { id, type, props, children: children.map((child) => child.id) },
        ...children.flatMap(pageNodes),
    ];
}

/**
 * Writes copy-inner lines onto the copied tree. Like the lines of a script,
 * each matches the copy as the lines above it leave it. Two lines with one
 * target that give one Node two values are refused: only the last would count.
 */
function applyCopyChanges(
    document: PageDocumentType,
    tree: NodeTreeType,
    block: readonly string[],
): void {
    const written = new Map<string, unknown>();
    const nodes = pageNodes(tree).map((node) => [node.id, node] as const);
    const copy: PageDocumentType = {
        ...document,
        root: tree.id,
        nodes: Object.fromEntries(nodes),
    };

    for (const entry of block) {
        // `set Badge label=New` is read as `Badge label=New`.
        const words = splitWords(entry.trim().replace(/^set /, ""));
        const rest = [...words];
        const ids = takeTargetIds(
            copy,
            rest,
            pathStepPattern,
            false,
            " in the copy",
        );
        const target = words.slice(0, words.length - rest.length).join(" ");
        const props = readProps(rest);
        if (Object.keys(props).length === 0) {
            throw new Error(`${target} in a copy needs prop=value`);
        }
        for (const id of ids) {
            const node = nodeAt(copy, id);
            for (const [key, value] of Object.entries(props)) {
                const place = `${id} ${key} ${target}`;
                if (
                    written.has(place) &&
                    !isSameValue(written.get(place), value)
                ) {
                    throw new Error(
                        `two lines set ${key} of ${target}; name each Node by a match, such as ${node.type}[${key}=value]`,
                    );
                }
                written.set(place, value);
            }
            writeProps(node.props, props);
        }
    }
}
