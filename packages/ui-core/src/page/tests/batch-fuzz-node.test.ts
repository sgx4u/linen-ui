import { expect, test } from "vitest";
import { applyBatch } from "../batch.js";
import {
    createPageHistory,
    redoBatch,
    undoBatch,
    type PageHistoryType,
} from "../history.js";
import {
    createPageDocument,
    type PageDocumentType,
    type PageNodeType,
} from "../page-document.js";
import { pageDocumentProblem } from "../check-document.js";
import {
    buttons,
    catalog,
    outdated,
    stack,
    styledCatalog,
    undoing as historyOfUndo,
} from "./fixtures.js";

/** `value` with the keys of every object in sorted order. */
function canon(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(canon);
    if (value !== null && typeof value === "object") {
        const out: Record<string, unknown> = {};
        for (const key of Object.keys(value).sort()) {
            Object.defineProperty(out, key, {
                value: canon((value as Record<string, unknown>)[key]),
                enumerable: true,
                writable: true,
                configurable: true,
            });
        }
        return out;
    }
    return value;
}

/** Whether two values give the same JSON, whatever the order of their keys. */
const same = (a: unknown, b: unknown) =>
    JSON.stringify(canon(a)) === JSON.stringify(canon(b));

/** The document without `lastId`, which is not part of history. */
const nodesOf = (document: PageDocumentType) => ({
    root: document.root,
    nodes: document.nodes,
});

/**
 * Notes every default id (`n` + number) that appears in `after` but not
 * in `before`. No default id may appear twice over a whole run, even
 * after its Node was removed.
 */
function noteIds(
    seen: Set<string>,
    before: PageDocumentType,
    after: PageDocumentType,
): void {
    for (const id of Object.keys(after.nodes)) {
        if (!/^n\d+$/.test(id) || Object.hasOwn(before.nodes, id)) continue;
        expect(seen.has(id), `default id ${id} was given out twice`).toBe(
            false,
        );
        seen.add(id);
    }
}

/**
 * The id of the Node that lists `id` as a child, or `undefined` for the
 * root or an id no Node lists.
 */
function parentOf(document: PageDocumentType, id: string): string | undefined {
    return Object.values(document.nodes).find((node) =>
        node.children.includes(id),
    )?.id;
}

/** The rank of `id` among the children of its parent that `other` has too. */
function rankOf(
    document: PageDocumentType,
    other: PageDocumentType,
    id: string,
): number {
    const parent = parentOf(document, id);
    if (parent === undefined) return -1;

    const kept = new Set(
        Object.hasOwn(other.nodes, parent)
            ? (other.nodes[parent] as PageNodeType).children
            : [],
    );
    return (document.nodes[parent] as PageNodeType).children
        .filter((child) => kept.has(child))
        .indexOf(id);
}

/** The JSON of an own key of `record`, or `"missing"`. */
function keyed(record: object | undefined, key: string): string {
    return record !== undefined && Object.hasOwn(record, key)
        ? JSON.stringify((record as Record<string, unknown>)[key])
        : "missing";
}

/** What a Node's `changed` entry must hold, or undefined when unlisted. */
function expectedKeys(
    start: PageDocumentType,
    end: PageDocumentType,
    id: string,
): string[] | undefined {
    const was = Object.hasOwn(start.nodes, id) ? start.nodes[id] : undefined;
    const now = Object.hasOwn(end.nodes, id) ? end.nodes[id] : undefined;
    if (was === undefined && now === undefined) return undefined;
    if (now === undefined) return Object.keys((was as PageNodeType).props);
    if (was === undefined || was.type !== now.type) {
        return [
            ...new Set([
                ...Object.keys(now.props),
                ...Object.keys(now.style ?? {}),
                ...(now.children.length > 0 ? ["children"] : []),
            ]),
        ];
    }

    const keys = new Set<string>();
    for (const key of new Set([
        ...Object.keys(was.props),
        ...Object.keys(now.props),
        ...Object.keys(was.style ?? {}),
        ...Object.keys(now.style ?? {}),
    ])) {
        if (
            keyed(was.props, key) !== keyed(now.props, key) ||
            keyed(was.style, key) !== keyed(now.style, key)
        ) {
            keys.add(key);
        }
    }
    if (!same(was.children, now.children)) keys.add("children");

    const moved =
        parentOf(start, id) !== parentOf(end, id) ||
        rankOf(start, end, id) !== rankOf(end, start, id);

    return keys.size > 0 || moved || !same(was, now) ? [...keys] : undefined;
}

const types = ["Stack", "Frame", "Other"];

const propNames = ["label", "tag"];

const pool = ["a", "b", "c", "d", "e", "f", "g", "h"];

/** One of `items`, chosen by the next number of the generator. */
function pick<Item>(next: () => number, items: readonly Item[]): Item {
    return items[Math.floor(next() * items.length)] as Item;
}

/** A random Operation on the Nodes of `document`, which a Batch may refuse. */
function candidate(next: () => number, document: PageDocumentType): unknown {
    const ids = Object.keys(document.nodes);
    const kind = next();
    if (kind < 0.3) {
        return {
            op: "add",
            parent: pick(next, ids),
            index: Math.floor(next() * 3),
            type: pick(next, types),
            ...(next() < 0.4 ? {} : { id: pick(next, pool) }),
            ...(next() < 0.5
                ? { props: { label: pick(next, ["L", "M"]) } }
                : {}),
        };
    }
    if (kind < 0.5) {
        return {
            op: "update",
            id: pick(next, ids),
            props: { [pick(next, propNames)]: pick(next, ["v1", "v2", null]) },
        };
    }
    if (kind < 0.65) return { op: "remove", id: pick(next, ids) };
    if (kind < 0.85) {
        return {
            op: "move",
            id: pick(next, ids),
            parent: pick(next, ids),
            index: Math.floor(next() * 3),
        };
    }
    return {
        op: "setStyle",
        id: pick(next, ids),
        styles: {
            [pick(next, ["gap", "color"])]: pick(next, [
                "color.red",
                "color.blue",
                null,
                "space.one",
            ]),
        },
    };
}

/**
 * Up to `length` Operations that are accepted one after another, each tried
 * against the document the earlier ones make.
 */
function sequence(
    next: () => number,
    start: PageDocumentType,
    length: number,
): unknown[] {
    const batch: unknown[] = [];
    let current = start;
    for (let step = 0; step < length; step += 1) {
        for (let tries = 0; tries < 12; tries += 1) {
            const one = candidate(next, current);
            const outcome = applyBatch({
                document: current,
                catalog: styledCatalog,
                batch: [one],
            });
            if (outcome.result.ok) {
                batch.push(one);
                current = outcome.document;
                break;
            }
        }
    }
    return batch;
}

/**
 * Operations that put back the Props, style keys and place of the Nodes of
 * `start` that `end` still holds.
 */
function undoing(start: PageDocumentType, end: PageDocumentType): unknown[] {
    const extra: unknown[] = [];
    for (const id of Object.keys(start.nodes)) {
        const was = start.nodes[id] as PageNodeType;
        const now = end.nodes[id];
        if (now === undefined) continue;
        const props: Record<string, unknown> = {};
        for (const key of Object.keys(was.props)) {
            if (keyed(was.props, key) !== keyed(now.props, key)) {
                props[key] = was.props[key];
            }
        }
        for (const key of Object.keys(now.props)) {
            if (!Object.hasOwn(was.props, key)) props[key] = null;
        }
        if (Object.keys(props).length > 0) {
            extra.push({ op: "update", id, props });
        }
        const styles: Record<string, unknown> = {};
        for (const key of Object.keys(was.style ?? {})) {
            if (keyed(was.style, key) !== keyed(now.style, key)) {
                styles[key] = (was.style as Record<string, unknown>)[key];
            }
        }
        for (const key of Object.keys(now.style ?? {})) {
            if (!Object.hasOwn(was.style ?? {}, key)) styles[key] = null;
        }
        if (Object.keys(styles).length > 0) {
            extra.push({ op: "setStyle", id, styles });
        }
    }
    for (const id of Object.keys(start.nodes)) {
        const parent = parentOf(start, id);
        if (parent === undefined || end.nodes[id] === undefined) continue;
        extra.push({
            op: "move",
            id,
            parent,
            index: (start.nodes[parent] as PageNodeType).children.indexOf(id),
        });
    }
    return extra;
}

/**
 * Expects undo of the step to give the Nodes of `start` and redo to give
 * `end`, with and without a Catalog.
 */
function roundTrip(
    start: PageDocumentType,
    end: PageDocumentType,
    history: PageHistoryType,
): void {
    for (const withCatalog of [false, true]) {
        const extra = withCatalog ? { catalog: styledCatalog } : {};
        const undone = undoBatch({ document: end, history, ...extra });
        expect(undone.result.ok).toBe(true);
        // Undo returns the starting Nodes. `lastId` is not lowered.
        expect(same(nodesOf(undone.document), nodesOf(start))).toBe(true);
        expect(undone.document.lastId).toBe(end.lastId);

        const redone = redoBatch({
            document: undone.document,
            history: undone.history,
            ...extra,
        });
        expect(redone.result.ok).toBe(true);
        expect(same(redone.document, end)).toBe(true);
    }
}

test("a seeded fuzz of Batches reports exactly what changed", () => {
    let noops = 0;
    let real = 0;

    for (let seed = 1; seed <= 2000; seed += 1) {
        const next = random(seed * 7919);
        let document = createPageDocument({
            type: "Stack",
            catalog: styledCatalog,
        });
        let history = createPageHistory(50);
        const seen = new Set<string>(["n1"]);

        for (let warm = Math.floor(next() * 4); warm > 0; warm -= 1) {
            const warmed = applyBatch({
                document,
                catalog: styledCatalog,
                batch: sequence(next, document, 3),
                history,
                origin: "user",
            });
            if (warmed.result.ok) {
                noteIds(seen, document, warmed.document);
                document = warmed.document;
                history = warmed.history as PageHistoryType;
            }
        }

        if (next() < 0.25) {
            const bare = Object.keys(document.nodes).filter(
                (id) => document.nodes[id]?.style === undefined,
            );
            const stored = structuredClone(document) as {
                nodes: Record<string, { style?: Record<string, string> }>;
            };
            const chosen = pick(next, bare.length > 0 ? bare : ["n1"]);
            (stored.nodes[chosen] as { style?: unknown }).style = {};
            document = stored as unknown as PageDocumentType;
        }

        let batch = sequence(next, document, 1 + Math.floor(next() * 5));
        if (next() < 0.5 && batch.length > 0) {
            const middle = applyBatch({
                document,
                catalog: styledCatalog,
                batch,
            }).document;
            for (const one of undoing(document, middle)) {
                const tried = applyBatch({
                    document: applyBatch({
                        document,
                        catalog: styledCatalog,
                        batch,
                    }).document,
                    catalog: styledCatalog,
                    batch: [one],
                });
                if (tried.result.ok) batch = [...batch, one];
            }
        }
        if (next() < 0.3) {
            const after = applyBatch({
                document,
                catalog: styledCatalog,
                batch,
            }).document;
            batch = [...batch, ...sequence(next, after, 2)];
        }

        const input = structuredClone(document);
        const outcome = applyBatch({
            document,
            catalog: styledCatalog,
            batch,
            history,
            origin: "user",
        });
        expect(outcome.result.ok).toBe(true);
        if (!outcome.result.ok) continue;
        expect(same(document, input)).toBe(true);
        noteIds(seen, document, outcome.document);

        let reference = document;
        for (const one of batch) {
            reference = applyBatch({
                document: reference,
                catalog: styledCatalog,
                batch: [one],
            }).document;
        }
        expect(same(nodesOf(outcome.document), nodesOf(reference))).toBe(true);

        const noop = same(document, outcome.document);
        expect(Object.keys(outcome.result.changed).length === 0).toBe(noop);

        if (noop) {
            noops += 1;
            expect(outcome.document).toBe(document);
            expect(outcome.history).toBe(history);
            continue;
        }
        real += 1;
        expect(outcome.document.lastId).toBe(reference.lastId);

        const ids = new Set([
            ...Object.keys(document.nodes),
            ...Object.keys(outcome.document.nodes),
        ]);
        for (const id of ids) {
            const wanted = expectedKeys(document, outcome.document, id);
            const listed = Object.hasOwn(outcome.result.changed, id)
                ? outcome.result.changed[id]
                : undefined;
            const was = document.nodes[id];
            const now = outcome.document.nodes[id];
            const contentOrParent =
                was === undefined ||
                now === undefined ||
                !same({ ...was, children: 0 }, { ...now, children: 0 }) ||
                !same(was.children, now.children) ||
                parentOf(document, id) !== parentOf(outcome.document, id);

            if (listed === undefined) {
                // Only a shift of index, in a Node the Batch did not touch.
                expect(contentOrParent).toBe(false);
            } else {
                expect(wanted).toBeDefined();
                expect([...listed].sort()).toEqual([...(wanted ?? [])].sort());
                expect(new Set(listed).size).toBe(listed.length);
            }
        }

        roundTrip(
            document,
            outcome.document,
            outcome.history as PageHistoryType,
        );
    }

    expect(noops).toBeGreaterThan(50);
    expect(real).toBeGreaterThan(500);
}, 60_000);

/** A small seeded generator (mulberry32), so a failure repeats. */
function random(seed: number): () => number {
    let state = seed;

    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

/** One Operation that is likely to be valid for `document`. */
function propose(document: PageDocumentType, next: () => number): unknown {
    /** One of `items`, chosen by the next number of the generator. */
    const pick = <Item>(items: readonly Item[]): Item =>
        items[Math.floor(next() * items.length)] as Item;

    const ids = Object.keys(document.nodes);
    const kind = pick(["add", "add", "update", "remove", "move", "setStyle"]);

    if (kind === "add") {
        const parent = pick(ids);
        const host = document.nodes[parent];
        const allowed = catalog.children[host?.type ?? ""] ?? [];
        if (allowed.length === 0 || host === undefined) return { op: "none" };

        const type = pick(allowed);
        const props =
            type === "Button"
                ? { label: `L${Math.floor(next() * 9)}` }
                : type === "Heading"
                  ? { level: pick(["1", "2", "3"]) }
                  : {};

        return {
            op: "add",
            parent,
            index: Math.floor(next() * (host.children.length + 1)),
            type,
            props,
            id: `x${Math.floor(next() * 1e9)}`,
        };
    }

    if (kind === "update") {
        const id = pick(ids);
        const type = document.nodes[id]?.type;
        if (type === "Button") {
            return {
                op: "update",
                id,
                props: { label: `U${Math.floor(next() * 9)}` },
            };
        }
        if (type === "Heading") {
            return {
                op: "update",
                id,
                props: { level: pick(["1", "2", "3"]) },
            };
        }
        return { op: "none" };
    }

    if (kind === "remove") return { op: "remove", id: pick(ids) };

    if (kind === "move") {
        const id = pick(ids);
        const parent = pick(ids);
        const host = document.nodes[parent];
        const room =
            (host?.children.length ?? 0) -
            (host?.children.includes(id) ? 1 : 0);

        return {
            op: "move",
            id,
            parent,
            index: Math.floor(next() * (room + 1)),
        };
    }

    const id = pick(ids);
    const key = pick(["gap", "color"]);
    return {
        op: "setStyle",
        id,
        styles: {
            [key]: next() < 0.4 ? null : `space.${Math.floor(next() * 5)}`,
        },
    };
}

test("random valid Batches undo to the start and redo to the end", () => {
    for (const seed of [1, 2, 3, 7, 42, 2026]) {
        const next = random(seed);
        const start = stack();

        let document = start;
        let history = createPageHistory(1000);
        const snapshots: PageDocumentType[] = [start];

        for (let round = 0; round < 80; round += 1) {
            const batch: unknown[] = [];
            let scratch = document;

            for (
                let count = 1 + Math.floor(next() * 3);
                count > 0;
                count -= 1
            ) {
                const operation = propose(scratch, next);
                const tried = applyBatch({
                    document: scratch,
                    batch: [operation],
                    catalog,
                });
                if (!tried.result.ok) continue;

                batch.push(operation);
                scratch = tried.document;
            }

            const outcome = applyBatch({
                document,
                batch,
                catalog,
                history,
                origin: "agent",
            });

            expect(outcome.result.ok, `seed ${seed} round ${round}`).toBe(true);
            expect(outcome.document).toEqual(scratch);

            document = outcome.document;
            history = outcome.history ?? history;

            if (outcome.history?.undo.length === snapshots.length) {
                snapshots.push(document);
            }
        }

        const end = document;
        expect(snapshots.length).toBeGreaterThan(20);

        while (history.undo.length > 0) {
            const undone = undoBatch({ document, history });
            expect(undone.result.ok).toBe(true);

            document = undone.document;
            history = undone.history;
            snapshots.pop();

            expect(document, `seed ${seed}`).toEqual(snapshots.at(-1));
        }

        expect(document).toEqual(start);

        while (history.redo.length > 0) {
            const redone = redoBatch({ document, history });
            expect(redone.result.ok).toBe(true);

            document = redone.document;
            history = redone.history;
        }

        expect(document).toEqual(end);
    }
});

test("random Batches around outdated Nodes undo and redo with the catalog", () => {
    const stale = new Set(["f", "old", "gone", "inside"]);
    let steps = 0;

    for (let seed = 1; seed <= 150; seed += 1) {
        const next = random(seed);
        let session = { document: outdated, history: createPageHistory(100) };
        const pages = [session.document];

        for (let round = 0; round < 25; round += 1) {
            const operation = propose(session.document, next) as {
                readonly id?: string;
                readonly parent?: string;
            };
            if (stale.has(operation.id ?? "")) continue;
            if (stale.has(operation.parent ?? "")) continue;

            const outcome = applyBatch({
                ...session,
                batch: [operation],
                catalog,
                origin: "user",
            });
            if (outcome.document === session.document) continue;

            session = {
                document: outcome.document,
                history: outcome.history as PageHistoryType,
            };
            pages.push(session.document);
        }

        for (const page of pages.slice(0, -1).reverse()) {
            const undone = undoBatch({ ...session, catalog });
            expect(undone.result, `seed ${seed}`).toMatchObject({ ok: true });
            expect(nodesOf(undone.document)).toEqual(nodesOf(page));
            session = undone;
        }
        for (const page of pages.slice(1)) {
            const redone = redoBatch({ ...session, catalog });
            expect(redone.result, `seed ${seed}`).toMatchObject({ ok: true });
            expect(nodesOf(redone.document)).toEqual(nodesOf(page));
            session = redone;
            steps += 1;
        }
    }

    expect(steps).toBeGreaterThan(300);
});

test("on a page with no problem, a step is taken when its result has none", () => {
    const answers = { taken: 0, refused: 0 };

    for (let seed = 1; seed <= 1500; seed += 1) {
        const next = random(seed);
        const host = pick(next, ["n1", "b", "c"]);
        const type = pick(next, ["Stack", "Button", "Frame", "Note", "Gone"]);
        const value = {
            id: "x",
            type,
            props: pick(next, [{}, { label: "L" }, { label: "" }]),
            children: [],
            ...(next() < 0.3
                ? { style: { gap: pick(next, ["space.1", "#fff"]) } }
                : {}),
        };
        const history = historyOfUndo(
            pick(next, [
                [
                    { op: "add", path: "/nodes/x", value },
                    {
                        op: "add",
                        path: `/nodes/${host}/children/0`,
                        value: "x",
                    },
                ],
                [
                    { op: "remove", path: "/nodes/n1/children/1" },
                    { op: "add", path: "/nodes/b/children/0", value: "c" },
                ],
                [
                    {
                        op: "replace",
                        path: "/nodes/b/props/label",
                        value: pick(next, ["Z", "", 1]),
                    },
                ],
                [
                    {
                        op: "add",
                        path: `/nodes/${host}/style`,
                        value: { [pick(next, ["gap", "size"])]: "space.2" },
                    },
                ],
                [
                    {
                        op: "replace",
                        path: "/nodes/b",
                        value: { ...value, id: "b" },
                    },
                ],
            ]),
        );

        const document = buttons();
        const free = undoBatch({ document, history });
        expect(free.result.ok).toBe(true);

        const problem = pageDocumentProblem({
            document: free.document,
            catalog,
        });
        const checked = undoBatch({ document, history, catalog });
        expect(checked.result.ok, `seed ${seed}`).toBe(problem === undefined);
        answers[checked.result.ok ? "taken" : "refused"] += 1;
    }

    expect(answers.taken).toBeGreaterThan(150);
    expect(answers.refused).toBeGreaterThan(300);
});
