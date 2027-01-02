/**
 * Checks a finished edit against the strings its request quotes. The check
 * compares two Page documents and calls no model.
 */

import { isSameValue, ownValue } from "../page/json-values.js";
import type { JsonSchemaPropertyType } from "../definitions/definition.type.js";
import type { PageCatalogType } from "../page/page-catalog.js";
import type { PageDocumentType, PageNodeType } from "../page/page-document.js";

/**
 * A quoted string of a request, in double or single quotes, without a `.` or
 * `,` that ends it. Curly single quotes are read as straight ones before. The
 * inch mark of `13"` and an apostrophe open none.
 */
const quotePattern =
    /(?<!\w)(?:["“”]([^"“”]*?)[.,]?["“”]|'([^']+?)[.,]?'(?!\w))/g;

/**
 * One sentence for each string that the request quotes and the edit leaves
 * out. A quoted string that is not on `before`, in any letter case, has to be
 * on `after`, where `50%` may be written as 50. An id, a Component or a Prop
 * name of a Node is no such string. An edit that only picks other enum, number
 * or boolean values, links or dates passes: `"50%"` is then written as 50,
 * `"large"` as `lg`, and `"March 5, 2027"` as `2027-03-05T00:00:00Z`. In any
 * other edit, such a value that the edit gives a Node, and that is no default
 * of a new one, passes when it is short for the string or has its numbers. Of
 * a link the last part counts: `/docs/about-us` is short for `"About us"`.
 * Straight and curly apostrophes are the same.
 *
 * The check does not read the meaning of the request, so an edit that passes
 * can still be wrong.
 *
 * @decision A string that a Node may write as another value is let through,
 * because refusing a right edit costs a call.
 */
export function findEditProblems(input: {
    readonly request: string;
    readonly before: PageDocumentType;
    readonly after: PageDocumentType;
    readonly catalog: PageCatalogType;
}): readonly string[] {
    const { before, after, catalog } = input;
    const request = withStraightApostrophes(input.request);
    const textBefore = pageText(before).toLowerCase();
    const textAfter = pageText(after);
    const quotes = [
        ...new Set(
            [...request.matchAll(quotePattern)].map(
                (match) => match[1] ?? (match[2] as string),
            ),
        ),
    ];
    const names = new Set(
        [...Object.values(before.nodes), ...Object.values(after.nodes)]
            .flatMap((node) => [node.id, node.type, ...Object.keys(node.props)])
            .map((name) => name.toLowerCase()),
    );
    // Each value that no text Prop holds and that the edit gives a Node.
    const picked = Object.values(after.nodes).flatMap((node) =>
        changedValues(
            catalog,
            ownValue(before.nodes, node.id),
            node,
            (property) => !isFreeText(property),
        ),
    );

    return (onlyPicksValues(input) ? [] : quotes)
        .filter(
            (quoted) =>
                !picked.some((value) => mayBeWrittenAs(quoted, value)) &&
                !names.has(quoted.toLowerCase()) &&
                !textBefore.includes(quoted.toLowerCase()) &&
                !textAfter.includes(quoted.replace(/%$/, "")),
        )
        .map(
            (quoted) =>
                `The request names "${quoted}", which is not on the page after this script.`,
        );
}

/**
 * Whether `after` has the Nodes of `before` at the same places, with the same
 * text in every text and text-list Prop that has no format, as a link has.
 */
function onlyPicksValues(input: {
    readonly before: PageDocumentType;
    readonly after: PageDocumentType;
    readonly catalog: PageCatalogType;
}): boolean {
    const { before, after, catalog } = input;

    return Object.values(after.nodes).every((node) => {
        const old = ownValue(before.nodes, node.id);

        return (
            old !== undefined &&
            isSameValue(old.children, node.children) &&
            changedValues(catalog, old, node, isFreeText).length === 0
        );
    });
}

/**
 * The values of `node`, as text, that differ from those of `old`, or from the
 * defaults when it is a new Node, in the Props that `takes` accepts.
 */
function changedValues(
    catalog: PageCatalogType,
    old: PageNodeType | undefined,
    node: PageNodeType,
    takes: (property: JsonSchemaPropertyType) => boolean,
): string[] {
    const schema = ownValue(catalog.components, node.type)?.schema;

    return Object.entries(schema?.properties ?? {}).flatMap(
        ([key, property]) => {
            const value = ownValue(node.props, key);
            return takes(property) &&
                !isSameValue(
                    value,
                    old === undefined
                        ? property.default
                        : ownValue(old.props, key),
                )
                ? [String(value)]
                : [];
        },
    );
}

/** Whether a Prop takes any text, and not one of a set or one with a format. */
function isFreeText({
    type,
    enum: values,
    format,
    items,
}: JsonSchemaPropertyType): boolean {
    return (
        (format ?? items?.format) === undefined &&
        items?.enum === undefined &&
        (type === "array" || (type === "string" && values === undefined))
    );
}

/**
 * Whether `value` may stand for `quoted`: the letters and digits of its last
 * part between `/` are in it in order, as those of `lg` in `large` and of
 * `/pricing/` in `Pricing`, or it has every number of a quoted date.
 */
function mayBeWrittenAs(quoted: string, value: string): boolean {
    const short = value.toLowerCase().replace(/.*\/(?=.)|[^\p{L}\p{N}]/gu, "");
    let found = 0;
    for (const char of quoted.toLowerCase()) {
        if (char === short[found]) found += 1;
    }
    /** The whole numbers in `text`, in order. */
    const numbersOf = (text: string): number[] =>
        (text.match(/\d+/g) ?? []).map(Number);
    const wanted = numbersOf(quoted);
    const held = numbersOf(value);

    return (
        (short !== "" && found === short.length) ||
        (wanted.length > 0 && wanted.every((number) => held.includes(number)))
    );
}

/** `text` with each curly apostrophe or single quote as a straight one. */
function withStraightApostrophes(text: string): string {
    return text.replace(/[‘’]/g, "'");
}

/** Every Prop value of a page, one a line. */
function pageText(document: PageDocumentType): string {
    return withStraightApostrophes(
        Object.values(document.nodes)
            .flatMap((node) => Object.values(node.props).flat())
            .join("\n"),
    );
}
