/** Finding the words being typed after a trigger character. */

/** A word that starts with a trigger character and ends at the caret. */
export type MentionWordType = {
    /** The trigger character it starts with. */
    readonly character: string;
    /** Where the character is in the text. */
    readonly start: number;
    /**
     * What is typed after the character, up to the caret. It can have spaces, as
     * in the name `Ada Lovelace`.
     */
    readonly query: string;
};

/** The longest query that is still offered options. */
const longestQuery = 40;

/**
 * Gives the words before the caret, from the nearest of the characters on.
 *
 * The character is at the start of the text or after white space, so an address
 * such as `a@b.com` has none. The query goes on over spaces, up to 40 characters,
 * and ends at a new line. One that starts with a space is not a query.
 *
 * @example
 * mentionAt("Ask @doc", 8, ["@"]); // { character: "@", start: 4, query: "doc" }
 * mentionAt("@Ada Lo", 7, ["@"]); // { character: "@", start: 0, query: "Ada Lo" }
 */
export function mentionAt(
    text: string,
    caret: number,
    characters: readonly string[],
): MentionWordType | undefined {
    const before = text.slice(0, caret);
    // The words before the caret, from the nearest one back.
    for (const { index: start } of [...before.matchAll(/\S+/g)].reverse()) {
        const character = characters.find((one) =>
            before.startsWith(one, start),
        );
        if (character === undefined) continue;

        const query = before.slice(start + character.length);
        const isQuery = query.length <= longestQuery && !/^\s|\n/.test(query);

        return isQuery ? { character, start, query } : undefined;
    }

    return undefined;
}

/**
 * Gives the options for a query with spaces in it: those whose label goes on from
 * it. So a list does not stay open over the words of a sentence.
 *
 * @example
 * goesOn([{ label: "Ada Lovelace" }, { label: "Ada" }], "ada "); // [{ label: "Ada Lovelace" }]
 */
export function goesOn<Option extends { readonly label: string }>(
    options: readonly Option[],
    query: string,
): readonly Option[] {
    const start = query.toLowerCase();

    return options.filter(({ label }) => label.toLowerCase().startsWith(start));
}
