import { getDamerauLevenshteinDistance } from "@sgx4u/string";
import { otherNames } from "@linen-ui/cli/scripts/other-names.mjs";

import type { SearchEntryType, SearchIndexType } from "./search.type";

import { URLS } from "@/constants/url.constant";
import { getExampleId } from "@/app/docs/_utils/to-id.util";

/** The most results in all, and of the kinds that would push the rest away. */
const MOST_RESULTS = 25;
const MOST_OF_KIND: Partial<Record<SearchEntryType["badge"], number>> = {
    Example: 8,
    Prop: 8,
};

/** What a kind of result adds, so an element is above its examples and Props. */
const KIND_SCORES: Record<SearchEntryType["badge"], number> = {
    Component: 12,
    Page: 10,
    Example: 4,
    Prop: 0,
};

type ComponentType = Pick<
    SearchIndexType["elements"][number],
    "category" | "description" | "slug" | "title"
>;

/** Makes the entry of a component itself, without its examples and Props. */
function toComponentEntry({
    category,
    description,
    slug,
    title,
}: ComponentType): SearchEntryType {
    return {
        badge: "Component",
        title,
        context: category,
        href: `${URLS.DOCS}/elements/${slug}`,
        words: `${description} ${otherNames[slug] ?? ""}`,
    };
}

/** Makes the entries of the search from the index as it is sent. */
export function toSearchEntries({
    pages,
    elements,
}: SearchIndexType): Array<SearchEntryType> {
    return [
        ...pages.flatMap(({ title, group, href, sections }) => [
            {
                badge: "Page" as const,
                title,
                context: group.toLowerCase(),
                href,
                words: sections[0]?.text ?? "",
            },
            // The first heading is the title of the page itself.
            ...sections.slice(1).map((section) => ({
                badge: "Page" as const,
                title: section.title,
                context: title,
                href: `${href}#${section.id}`,
                words: section.text,
            })),
        ]),
        ...elements.flatMap((element) => {
            const component = toComponentEntry(element);
            const { href } = component;

            return [
                component,
                ...element.examples.map((title) => ({
                    badge: "Example" as const,
                    title,
                    context: element.title,
                    href: `${href}#${getExampleId(title)}`,
                    words: "",
                })),
                ...element.api.flatMap(({ name, id, keys }) =>
                    keys.map((key) => ({
                        badge: "Prop" as const,
                        title: key,
                        context: name,
                        href: `${href}#${id}`,
                        words: "",
                    })),
                ),
            ];
        }),
    ];
}

/** Tells whether a word is typed with a small mistake, by the letters typed so far. */
function isNearly(typed: string, word: string): boolean {
    // Short words are near too many others, and the first letter is mostly right.
    if (typed.length < 4 || typed[0] !== word[0]) return false;

    const allowed = typed.length < 7 ? 1 : 2;
    return [word, word.slice(0, typed.length)].some(
        (second) =>
            Math.abs(second.length - typed.length) <= allowed &&
            (getDamerauLevenshteinDistance({
                first: typed,
                second,
                unit: "codeUnit",
            }) ?? Infinity) <= allowed,
    );
}

/** Cuts a text into its words. A search and what it looks through are cut alike. */
function toWords(text: string): Array<string> {
    return text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(Boolean);
}

/**
 * Scores one typed word against a text. 0 means that it is not there. A small
 * mistake is allowed only in one of the misspelled words.
 */
function scoreText(
    typed: string,
    text: string,
    misspelled: ReadonlySet<string>,
): number {
    const words = toWords(text);
    if (words.includes(typed)) return 4;
    if (words.some((word) => word.startsWith(typed))) return 3;
    if (typed.length > 2 && words.some((word) => word.includes(typed)))
        return 2;
    if (misspelled.has(typed) && words.some((word) => isNearly(typed, word)))
        return 1;
    return 0;
}

/** Scores an entry for a search. Every word of the search has to be in it. */
function scoreEntry(
    entry: SearchEntryType,
    query: string,
    misspelled: ReadonlySet<string>,
): number {
    const title = entry.title.toLowerCase();
    // "tool tip" finds the Tooltip, and "nextjs" the page of Next.js.
    const joined = toWords(query).join("");
    const joinedTitle = toWords(title).join("");
    let score = KIND_SCORES[entry.badge];

    if (joinedTitle === joined) return score + 60;
    if (joined.length > 2 && joinedTitle.startsWith(joined))
        return score + 40 - Math.min(joinedTitle.length - joined.length, 15);

    const words = toWords(query);
    if (words.length === 0) return 0;

    let isInTitle = false;
    for (const typed of words) {
        const inTitle = scoreText(typed, title, misspelled) * 5;
        const inContext = scoreText(typed, entry.context, misspelled) * 2;
        const best = Math.max(
            inTitle,
            inContext,
            scoreText(typed, entry.words, misspelled),
        );
        if (best === 0) return 0;
        if (inTitle > 0) isInTitle = true;
        score += best;
    }

    // An example or a Prop is not found by the name of its element alone.
    return isInTitle || KIND_SCORES[entry.badge] >= KIND_SCORES.Page
        ? score
        : 0;
}

/** Gives the words of a search that no entry has as they are typed. */
function findMisspelled(
    query: string,
    entries: Array<SearchEntryType>,
): ReadonlySet<string> {
    const none = new Set<string>();

    return new Set(
        toWords(query).filter(
            (word) => !entries.some((entry) => scoreEntry(entry, word, none)),
        ),
    );
}

/** Finds the components for a search, in their order. An empty one finds them all. */
export function findComponents<Component extends ComponentType>(
    components: Array<Component>,
    query: string,
): Array<Component> {
    const typed = query.trim().toLowerCase();
    if (typed === "") return components;

    const entries = components.map(toComponentEntry);
    const misspelled = findMisspelled(typed, entries);

    return components.filter((_, index) => {
        const entry = entries[index];
        return entry !== undefined && scoreEntry(entry, typed, misspelled) > 0;
    });
}

/** Finds the entries for a search, the best first. */
export function searchEntries(
    query: string,
    entries: Array<SearchEntryType>,
): Array<SearchEntryType> {
    const typed = query.trim().toLowerCase();
    if (typed === "") return [];

    const misspelled = findMisspelled(typed, entries);
    const counts: Partial<Record<SearchEntryType["badge"], number>> = {};
    return entries
        .map((entry) => ({
            entry,
            score: scoreEntry(entry, typed, misspelled),
        }))
        .filter(({ score }) => score > 0)
        .sort((first, second) => second.score - first.score)
        .map(({ entry }) => entry)
        .filter(({ badge }) => {
            const count = (counts[badge] ?? 0) + 1;
            counts[badge] = count;
            return count <= (MOST_OF_KIND[badge] ?? MOST_RESULTS);
        })
        .slice(0, MOST_RESULTS);
}
