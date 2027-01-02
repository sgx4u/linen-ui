/**
 * The styled Highlight. Each match is a TextFormat `mark`.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import { cn } from "linen-ui";
import {
    highlightClassName,
    highlightProps,
    highlightRanges,
    type HighlightVariantType,
} from "../core/highlight-definition.js";
import { textFormatClassName } from "../../text-format/core/text-format-definition.js";

/** The Props of a Highlight: its own, and every one of a `span`. */
export type HighlightPropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children"
> & {
    /** The words to show. */
    readonly text: string;
    /** What to mark in them, as plain text. A blank one marks nothing. */
    readonly query: string;
    /**
     * Leaves out a match that is part of a longer word.
     * @defaultValue `false`
     */
    readonly wholeWord?: boolean;
    /**
     * Matches only the same case.
     * @defaultValue `false`
     */
    readonly caseSensitive?: boolean;
    /**
     * How a match is marked: with the `mark` of a TextFormat, a `soft` wash, an
     * `outline`, an `underline`, or a `marker` over the lower half of the words.
     * @defaultValue `"mark"`
     */
    readonly variant?: HighlightVariantType;
};

/**
 * Renders `text` with each place `query` matches in it marked.
 *
 * It is a `span` with each match in a `mark`, so the words read as `text`.
 * An empty `text` gives an empty `span`. A letter that an accent
 * follows is another letter, so it is not a match. A mark takes in the vowel
 * signs after it, as Hindi, Thai and Arabic have.
 *
 * @example
 * <Highlight text="The cat sat" query="at" />
 */
export function Highlight({
    text,
    query,
    wholeWord = false,
    caseSensitive = false,
    variant = highlightProps.variant.default,
    ...props
}: HighlightPropsType): ReactElement {
    const pieces: ReactNode[] = [];
    let from = 0;

    for (const [start, end] of highlightRanges(text, {
        query,
        wholeWord,
        caseSensitive,
    })) {
        pieces.push(
            text.slice(from, start),
            <mark
                data-slot="highlight-match"
                key={start}
                className={cn(
                    textFormatClassName("mark"),
                    highlightClassName(variant),
                )}
            >
                {text.slice(start, end)}
            </mark>,
        );
        from = end;
    }

    return (
        <span data-slot="highlight" {...props}>
            {pieces}
            {text.slice(from)}
        </span>
    );
}
