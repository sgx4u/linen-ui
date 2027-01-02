/**
 * Node ids: which are allowed, and the default generator, which gives `n1`,
 * `n2`, … A caller's own generator takes its place.
 */

import type { MutableDocumentType, PageDocumentType } from "./page-document.js";

const idPattern = /^[A-Za-z][A-Za-z0-9]*$/;

/** The most characters a Node id may have. */
const maxNodeIdLength = 64;

/**
 * Whether `id` is a string of at most `maxNodeIdLength` characters: an
 * ASCII letter, then letters and digits.
 */
export function isNodeId(id: unknown): id is string {
    return (
        typeof id === "string" &&
        id.length <= maxNodeIdLength &&
        idPattern.test(id)
    );
}

/** The highest number a default id may have: 15 nines. */
const maxIdNumber = 999_999_999_999_999;

/**
 * The default id generator: `n` and the number after the larger of `lastId`
 * and the highest `n` + number (at most 15 digits) in `before`. The Nodes are
 * counted when the first id is asked for, and each number is written to
 * `target.lastId`. When the next number would have more than 15 digits it
 * returns an id that is not valid, so the caller reports it.
 */
export function defaultIdGenerator(input: {
    /** The document whose ids and `lastId` the count goes on from. */
    readonly before: PageDocumentType;
    /** The working copy that remembers the highest number given out. */
    readonly target: MutableDocumentType;
}): () => string {
    const { before, target } = input;
    let last: number | undefined;

    return () => {
        last ??= highestIdNumber(before);
        last += 1;
        if (last > maxIdNumber) return "";

        target.lastId = last;
        return `n${last}`;
    };
}

/** The highest number a default id of `document` has or has had. */
function highestIdNumber(document: PageDocumentType): number {
    let highest = document.lastId ?? 0;

    for (const id of Object.keys(document.nodes)) {
        const digits = /^n(\d{1,15})$/.exec(id)?.[1];
        if (digits !== undefined) highest = Math.max(highest, Number(digits));
    }

    return highest;
}

/**
 * The next id of the generator that the document does not hold. It is
 * `undefined` when the generator returns an id that is not valid, or keeps
 * returning ids the document holds.
 */
export function nextFreeId(input: {
    /** The working copy, whose ids are taken. */
    readonly document: MutableDocumentType;
    /** Gives a candidate id. */
    readonly generateId: () => string;
}): string | undefined {
    const { document, generateId } = input;
    // The node count is only needed once an id collides, so a default id
    // costs no pass over the nodes.
    let limit: number | undefined;

    for (let attempt = 1; ; attempt += 1) {
        const id = generateId();
        if (!isNodeId(id)) return undefined;
        if (!Object.hasOwn(document.nodes, id)) return id;

        limit ??= Object.keys(document.nodes).length + 1;
        if (attempt >= limit) return undefined;
    }
}
