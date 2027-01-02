/**
 * Resolves a script target against a Page document.
 */

import { ownValue } from "../page/json-values.js";
import type { PageDocumentType, PageNodeType } from "../page/page-document.js";
import { subtreeIds } from "../page/tree.js";
import { nodeAt } from "./outline.js";
import { readProps, splitPath, splitWords } from "./script-text.js";

/**
 * A step of a path written without `>`: a type or a match, with or
 * without `:first` or `:last`.
 */
export const pathStepPattern: RegExp = /^[A-Z]\w*(\[.*\])?(:first|:last)?$/;

/** A match, which is never the type of a new Node. */
export const matchStepPattern: RegExp = /^[A-Z]\w*\[.*\](:first|:last)?$/;

/** A type alone, with or without `:first` or `:last`. */
const typeStepPattern = /^[A-Z]\w*(:first|:last)?$/;

/**
 * Reads one target from the front of `list`, takes its words off it, and
 * returns the ids it names; throws when there is none. A next word that
 * fits `step` goes on with the path although no `>` is before it, and
 * the type of a Node after its id, copied from its Outline line, is dropped.
 * With `several`, a match after an id or another match that names no Node
 * inside is the next target and stays in `list`; so does the id of a Node,
 * which may start with a capital as a type does. `place` says in a
 * rejection where the Nodes are looked for, when it is not the page.
 *
 * @decision A type after a type or a match names the Nodes inside, also when
 * both are the same type, because dropping it would change or delete the outer
 * Node of two nested ones.
 * @decision With `several`, a type before or after another target is never a
 * list of two when it names nothing inside, because `del Card:first Button`
 * would then delete the Card and every Button of the page.
 */
export function takeTargetIds(
    document: PageDocumentType,
    list: string[],
    step?: RegExp,
    several = false,
    place = "",
): string[] {
    list.unshift(...splitPath(list.shift() ?? ""));
    const parts = [list.shift() ?? ""];
    let ids = idsOfStep(document, parts[0] as string, undefined);
    /** Whether `word` goes on with the path. */
    const continuesPath = (word = ""): boolean =>
        word === ">" ||
        (step?.test(word) === true &&
            !(several && ownValue(document.nodes, word) !== undefined));
    while (continuesPath(list[0])) {
        const joined = list[0] === ">";
        if (joined) list.shift();
        else if (
            ids[0] === parts.at(-1) &&
            nodeAt(document, ids[0] as string).type === list[0]
        ) {
            list.shift();
            continue;
        }
        const [part] = list;
        if (part === undefined) throw new Error("a path ends with >");
        const inside = idsOfStep(document, part, ids);
        const stray = [part, parts.at(-1) as string].some(
            (word) =>
                typeStepPattern.test(word) &&
                ownValue(document.nodes, word) === undefined,
        );
        if (several && !joined && inside.length === 0 && !stray) break;
        list.shift();
        parts.push(part);
        ids = inside;
    }
    if (ids.length === 0)
        throw new Error(`nothing${place} matches ${parts.join(" > ")}`);

    return ids;
}

/**
 * Every Node that the targets at the front of `list` name, up to a word
 * that `isEnd`: once each, without a Node inside another one, which goes
 * with it.
 */
export function takeSeveralTargetIds(
    document: PageDocumentType,
    list: string[],
    isEnd: (word: string) => boolean,
): string[] {
    const ids: string[] = [];
    do ids.push(...takeTargetIds(document, list, pathStepPattern, true));
    while (list.length > 0 && !isEnd(list[0] as string));
    const inside = new Set(
        ids.flatMap((id) => subtreeIds({ document, id }).slice(1)),
    );

    return [...new Set(ids)].filter((id) => !inside.has(id));
}

/**
 * One target that must name one Node.
 */
export function takeTargetId(
    document: PageDocumentType,
    list: string[],
    step?: RegExp,
): string {
    const words = [...list];
    const ids = takeTargetIds(document, list, step);
    if (ids.length !== 1) {
        const target = words.slice(0, words.length - list.length).join(" ");
        throw new Error(
            `${target} names ${ids.length} Nodes, it must name one`,
        );
    }

    return ids[0] as string;
}

/**
 * The ids one element of a target names, inside `scope` when given.
 */
function idsOfStep(
    document: PageDocumentType,
    word: string,
    scope: readonly string[] | undefined,
): string[] {
    // `Grid:first[columns=4]` is read as `Grid[columns=4]:first`.
    const text = word.replace(/^([^[]+)(:first|:last)(\[.*\])$/, "$1$3$2");
    const pick = /:(first|last)$/.exec(text)?.[1];
    const bare = pick === undefined ? text : text.slice(0, -pick.length - 1);
    const isId = ownValue(document.nodes, bare) !== undefined;
    const pool =
        scope === undefined
            ? subtreeIds({ document, id: document.root })
            : scope.flatMap((id) => subtreeIds({ document, id }).slice(1));
    const match = isId ? undefined : readMatch(bare);
    const found = [...new Set(pool)].filter((id) => {
        const node = nodeAt(document, id);
        return match === undefined
            ? id === bare
            : node.type === match.type && holdsProps(node, match.props);
    });

    if (pick === undefined) return found;
    return pick === "first" ? found.slice(0, 1) : found.slice(-1);
}

/** A type, and the Props a Node must hold. */
type MatchType = Pick<PageNodeType, "type" | "props">;

/**
 * A type, or a type with Props in brackets.
 */
function readMatch(word: string): MatchType {
    const found = /^([^[]*)(?:\[(.*)\])?$/.exec(word);
    if (found === null) throw new Error("a match is not closed");
    const [, type = "", written = ""] = found;
    if (type === "") throw new Error("needs a target");
    // `Stack[direction=row][gap=sm]` is read as one match.
    const inner = written.replace(
        /("(?:[^"\\]|\\.)*")|\]\[/g,
        (_, quoted: string | undefined) => quoted ?? ",",
    );

    return { type, props: readProps(splitWords(inner, " ,")) };
}

/**
 * Whether `node` holds every value of `props`, compared as text. Lists
 * are compared item by item, and a Node without a Prop holds `null` for it.
 */
function holdsProps(node: MatchType, props: MatchType["props"]): boolean {
    return Object.entries(props).every(
        ([key, value]) =>
            comparableText(ownValue(node.props, key) ?? null) ===
            comparableText(value),
    );
}

/** The items of a Prop value, each as text. One value is a list of one. */
function comparableText(value: unknown): string {
    return JSON.stringify([value].flat(2).map(String));
}
