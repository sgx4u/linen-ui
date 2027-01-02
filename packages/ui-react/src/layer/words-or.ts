/**
 * Gives the words, or the ones to use in place of none. Blank words count as
 * none, so what they name always has a name.
 *
 * @example
 * wordsOr(" ", "Open"); // "Open"
 */
export function wordsOr(words: string | undefined, fallback: string): string {
    return words?.trim() ? words : fallback;
}
