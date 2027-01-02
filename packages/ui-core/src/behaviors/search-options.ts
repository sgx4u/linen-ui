/** The search in a list of options, such as those of a command menu. */

/** Lower case, with no accents, so `Café` is found by `cafe`. */
function plain(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
}

/**
 * Gives the options that hold every word of the search, in the order they have.
 *
 * A word is looked for in the label and the keywords, with no regard to upper
 * case or accents. A search with no words gives all options.
 *
 * @example
 * searchOptions([{ label: "New file" }, { label: "Open file" }], "file op");
 * // [{ label: "Open file" }]
 */
export function searchOptions<
    Option extends {
        /** The words the option shows. */
        readonly label: string;
        /** Other words that find it. */
        readonly keywords?: readonly string[] | undefined;
    },
>(options: readonly Option[], search: string): readonly Option[] {
    const words = plain(search).split(/\s+/).filter(Boolean);

    return options.filter(({ label, keywords = [] }) => {
        const text = plain([label, ...keywords].join(" "));

        return words.every((word) => text.includes(word));
    });
}
