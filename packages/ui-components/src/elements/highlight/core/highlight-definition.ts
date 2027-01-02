/**
 * The styled Highlight's Definition. A match is drawn as
 * the `mark` of TextFormat, so the Highlight has no classes of its
 * own. `highlightRanges` finds the matches.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Highlight's `variant` Prop: how a match is marked. */
export type HighlightVariantType = keyof typeof variantClasses;

const variantClasses = {
    // The `mark` of a TextFormat draws it, with classes of its own.
    mark: "",
    soft: "rounded-md bg-muted-light text-inherit forced-colors:bg-[Mark] forced-colors:text-[MarkText]",
    outline: "rounded-md border border-primary bg-transparent text-inherit",
    underline: "bg-transparent text-inherit underline decoration-primary decoration-2 underline-offset-2",
    marker: "bg-transparent bg-linear-to-t from-warn-light from-45% to-transparent to-45% text-inherit",
} as const;

const highlightClasses = { variants: { variant: variantClasses } };

/** The Props of the Highlight: the source of their values and defaults. */
export const highlightProps = {
    text: { type: "text", required: true },
    query: { type: "text", required: true },
    wholeWord: { type: "boolean", default: false },
    caseSensitive: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as HighlightVariantType[],
        default: "mark",
    },
} as const;

/**
 * The Highlight: marks each place its `query` matches in some words.
 */
export const highlightDefinition: ComponentDefinitionType<
    typeof highlightProps
> = /* @__PURE__ */ defineComponent({
    name: "Highlight",
    description: "Marks each place a query matches in some words.",
    pattern: "static",
    parts: {
        root: { element: "span" },
    },
    children: [],
    props: highlightProps,
    classes: highlightClasses,
});

/**
 * Gives the classes of one match. `mark` gives none, so it has the look of the
 * `mark` of a TextFormat.
 *
 * @example
 * highlightClassName("soft");
 * @see {@link highlightDefinition} The Definition of the Highlight.
 */
export function highlightClassName(variant: HighlightVariantType): string {
    return classNameOf(highlightClasses, { variant });
}

/** What `highlightRanges` looks for, and how it matches. */
export type HighlightOptionsType = {
    /** The plain text to find. A blank one matches nothing. */
    readonly query: string;
    /**
     * Whether a match must not touch a letter, digit, combining mark or
     * underscore.
     */
    readonly wholeWord: boolean;
    /** Whether upper and lower case differ. */
    readonly caseSensitive: boolean;
};

const regexSpecialCharacters = /[.*+?^${}()|[\]\\]/g;
const wordCharacter = String.raw`[\p{L}\p{N}\p{M}_]`;

/**
 * Finds each match of `query` in `words`.
 *
 * The query is plain text: `.` matches a dot. A blank query matches nothing. A
 * match never ends just before an accent: a letter that one follows is another
 * letter, as `e` is in a decomposed `é`. The one exception is the Greek iota
 * subscript when case is ignored. A match takes in the signs of its script that
 * follow it, such as a Hindi, Thai or Arabic vowel sign. An emoji is matched
 * with its skin tone and what is joined to it, or not at all; a flag has no such
 * rule, and can be matched in part. Matches do not overlap.
 *
 * @returns The `[start, end]` index pairs in order, with `end` not included,
 * counted as string indexes are.
 * @decision A Hindi, Thai or Arabic vowel sign does not stop a match as an accent does,
 * because a reader who types a word gets its letters before their signs. The
 * sign is part of the match, because one drawn apart from its letter is broken.
 * @example
 * highlightRanges("a cat, a category", {
 *     query: "cat",
 *     wholeWord: true,
 *     caseSensitive: false,
 * }); // [[2, 5]]
 * @see {@link highlightDefinition} The Definition of the Highlight.
 */
export function highlightRanges(
    words: string,
    options: HighlightOptionsType,
): readonly (readonly [number, number])[] {
    if (options.query.trim() === "") return [];

    const query = options.query.replace(
        regexSpecialCharacters,
        String.raw`\$&`,
    );
    // Without case, a mark under a Greek letter is one with the letter `ι`, which is
    // no mark: `κα` is in `και`.
    const mark = String.raw`(?!ι)\p{M}`;
    // An accent serves many scripts; a vowel sign belongs to its own, or is Arabic.
    const accent = String.raw`(?=\p{Script=Inherited})(?![\p{Script_Extensions=Arabic}\uFE0F])${mark}`;
    const notInEmoji = String.raw`(?<!\u200D(?=\p{Extended_Pictographic}))`;
    const restOfEmoji = String.raw`\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic}`;
    const pattern = new RegExp(
        options.wholeWord
            ? `(?<!${wordCharacter})${notInEmoji}${query}(?:${restOfEmoji})*(?!${wordCharacter}|${restOfEmoji})`
            : `${notInEmoji}${query}(?!${accent})(?:${mark}|${restOfEmoji})*`,
        options.caseSensitive ? "gu" : "giu",
    );

    return [...words.matchAll(pattern)].map((match) => [
        match.index,
        match.index + match[0].length,
    ]);
}
