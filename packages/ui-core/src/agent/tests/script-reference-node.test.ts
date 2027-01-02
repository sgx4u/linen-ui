import { expect, test } from "vitest";
import { createPageHistory, undoBatch } from "../../page/history.js";
import type { PageDocumentType } from "../../page/page-document.js";
import { applyScript } from "../apply-script.js";
import { pageSession } from "./page-agent-fixture.js";

/** A Node of the slow page model, which holds its children itself. */
type ModelNodeType = {
    id: string;
    readonly type: "Container" | "Card" | "Badge";
    /** The title or the label, `null` for a Container. */
    text: string | null;
    children: ModelNodeType[];
    /** Whether the script moved it, so a `del` of a Node around it is refused. */
    moved?: boolean;
};

const texts = [
    ..."A,B,Go now,null,1.50,x=y,a > b,it's,[z],50%,$n,a|b,true,\\,“q”,-,/".split(","),
    'say "hi"',
    "C, D",
];

/** Whole numbers below a limit, the same ones for one `seed`. */
function createRandom(seed: number): (limit: number) => number {
    let state = seed;

    return (limit) => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32) * limit);
    };
}

/** `node` and every Node in it, in page order. */
function nodesIn(node: ModelNodeType): ModelNodeType[] {
    return [node, ...node.children.flatMap(nodesIn)];
}

/** `node` as nested lists, to compare with `documentShape`. */
function modelShape({ id, type, text, children }: ModelNodeType): unknown {
    return [id, type, text, children.map(modelShape)];
}

/** The Node `id` of a page as nested lists. */
function documentShape(document: PageDocumentType, id: string): unknown {
    const { type, props, children } = document.nodes[id]!;
    const text = props["title"] ?? props["label"] ?? null;

    return [
        id,
        type,
        text,
        children.map((child) => documentShape(document, child)),
    ];
}

/** The lines that add `node`, indented by `depth`. */
function newNodeLines(node: ModelNodeType, depth: number): string[] {
    const { type, text, children } = node;
    const prop = `${type === "Card" ? "title" : "label"}=${JSON.stringify(text)}`;

    return [
        `${" ".repeat(depth)}${type}${text === null ? "" : ` ${prop}`}`,
        ...children.flatMap((child) => newNodeLines(child, depth + 1)),
    ];
}

/** A script of random lines, with the page a slow model says they make. */
function randomScript(random: (limit: number) => number): {
    readonly script: string;
    readonly root: ModelNodeType;
} {
    const pick = <Item>(items: readonly Item[]): Item =>
        items[random(items.length)] as Item;
    const root: ModelNodeType = {
        id: "n1",
        type: "Container",
        text: null,
        children: [],
    };
    const lines: string[] = [];
    let last = 0;
    /** Gives `node` and every Node in it the next ids, in page order. */
    const withIds = (node: ModelNodeType): ModelNodeType => {
        for (const inner of nodesIn(node)) inner.id = `a${++last}`;
        return node;
    };
    const siblingsOf = (node: ModelNodeType): ModelNodeType[] =>
        nodesIn(root).find(({ children }) => children.includes(node))!.children;
    const put = (
        where: string,
        anchor: ModelNodeType,
        nodes: ModelNodeType[],
    ): void => {
        if (where === "into") {
            anchor.children.push(...nodes);
            return;
        }
        const siblings = siblingsOf(anchor);
        const at = siblings.indexOf(anchor);
        siblings.splice(where === "after" ? at + 1 : at, 0, ...nodes);
    };
    const newNode = (): ModelNodeType => {
        const type = pick(["Container", "Card", "Badge"] as const);
        return {
            id: "",
            type,
            text: type === "Container" ? null : pick(texts),
            children:
                type === "Badge"
                    ? []
                    : Array.from({ length: random(3) }, () => ({
                          id: "",
                          type: "Badge",
                          text: pick(texts),
                          children: [],
                      })),
        };
    };

    for (let step = 0; step < 10; step += 1) {
        const inner = nodesIn(root).slice(1);
        const command =
            inner.length === 0
                ? "add"
                : pick(["add", "set", "match", "del", "move", "copy", "wrap"]);
        const where =
            inner.length === 0 ? "into" : pick(["into", "after", "before"]);
        const anchor = pick(
            where === "into"
                ? nodesIn(root).filter(({ type }) => type !== "Badge")
                : inner,
        );
        const node = inner.length === 0 ? root : pick(inner);
        const text = pick(texts);

        if (command === "add") {
            const nodes = Array.from({ length: 1 + random(2) }, () =>
                withIds(newNode()),
            );
            lines.push(
                `add ${where} ${anchor.id}`,
                ...nodes.flatMap((added) => newNodeLines(added, 1)),
            );
            put(where, anchor, nodes);
        } else if (command === "set") {
            if (node.text === null || node.text === text) continue;
            const prop = node.type === "Card" ? "title" : "label";
            lines.push(`set ${node.id} ${prop}=${JSON.stringify(text)}`);
            node.text = text;
        } else if (command === "match") {
            if (node.type !== "Badge" || node.text === text) continue;
            const old = node.text;
            lines.push(
                `set Badge[label=${JSON.stringify(old)}] label=${JSON.stringify(text)}`,
            );
            for (const badge of inner) {
                if (badge.type === "Badge" && badge.text === old) {
                    badge.text = text;
                }
            }
        } else if (command === "del") {
            const holdsMoved = nodesIn(node)
                .slice(1)
                .some(({ moved }) => moved);
            if (holdsMoved) continue;
            lines.push(`del ${node.id}`);
            const siblings = siblingsOf(node);
            siblings.splice(siblings.indexOf(node), 1);
        } else if (command === "move") {
            if (nodesIn(node).includes(anchor)) continue;
            const before = JSON.stringify(modelShape(root));
            const siblings = siblingsOf(node);
            siblings.splice(siblings.indexOf(node), 1);
            put(where, anchor, [node]);
            if (JSON.stringify(modelShape(root)) === before) continue;
            node.moved = true;
            lines.push(`move ${node.id} ${where} ${anchor.id}`);
        } else if (command === "copy") {
            const copy = withIds(structuredClone(node));
            for (const copied of nodesIn(copy)) copied.moved = false;
            lines.push(`copy ${node.id}`);
            put("after", node, [copy]);
        } else {
            const siblings = siblingsOf(node);
            const at = siblings.indexOf(node);
            const children = siblings.slice(at, at + 1 + random(2));
            for (const child of children) child.moved = true;
            const names = children.map(({ id }) => id).reverse();
            lines.push(`wrap ${names.join(" ")} as Card title=W`);
            siblings.splice(at, children.length, {
                id: `a${++last}`,
                type: "Card",
                text: "W",
                children,
            });
        }
    }

    return { script: lines.join("\n"), root };
}

test("random scripts make the page a slow model makes, and one undo takes each back", () => {
    const random = createRandom(1);
    const session = { ...pageSession(), history: createPageHistory(5) };

    for (let round = 0; round < 100; round += 1) {
        const { script, root } = randomScript(random);
        const { output, session: next } = applyScript({ session, script });

        expect(output, script).toContain("APPLIED");
        expect(documentShape(next.document, "n1"), script).toEqual(
            modelShape(root),
        );
        expect(undoBatch({ ...session, ...next }).document, script).toEqual(
            session.document,
        );
    }
});
