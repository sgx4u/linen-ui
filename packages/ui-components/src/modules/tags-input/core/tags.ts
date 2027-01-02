/**
 * The tags of a TagsInput: how typed text splits into them, and which of them
 * are taken.
 */

/** Why a tag was not taken. */
export type TagRefusalType =
    | { readonly reason: "duplicate" | "maximum" | "option" }
    | { readonly reason: "invalid"; readonly message: string };

/** What `addTags` gives. */
export type AddedTagsType = {
    /** The tags after the taken ones are added. */
    readonly tags: readonly string[];
    /** The taken ones. */
    readonly added: readonly string[];
    /** The ones that were not taken. */
    readonly refused: readonly string[];
    /** Why the first of those was not taken, if one was not. */
    readonly refusal: TagRefusalType | undefined;
};

/**
 * Splits text at line breaks, tabs and the delimiters that are one character,
 * and drops what is empty.
 *
 * @example
 * splitTags("tokens, theme\nRTL", [","]); // ["tokens", "theme", "RTL"]
 */
export function splitTags(
    text: string,
    delimiters: readonly string[],
): readonly string[] {
    const marks = delimiters
        .filter((delimiter) => delimiter.length === 1)
        .map((delimiter) => delimiter.replace(/[\\\]^-]/, "\\$&"))
        .join("");

    return text
        .split(new RegExp(`[\\n\\r\\t${marks}]`, "u"))
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");
}

/**
 * Adds each text that can be a tag, in order. Tags are compared without case.
 *
 * With `options`, a text has to be one of them, and is written as it is there.
 *
 * @example
 * addTags({ tags: ["RTL"], texts: ["rtl", "Theme"] });
 * // { tags: ["RTL", "Theme"], added: ["Theme"], refused: ["rtl"], … }
 */
export function addTags(input: {
    /** The tags there are. */
    readonly tags: readonly string[];
    /** The texts to add. */
    readonly texts: readonly string[];
    /** The most tags there can be. */
    readonly maximum?: number | undefined;
    /** Whether a tag can be there twice. */
    readonly allowDuplicates?: boolean | undefined;
    /** Gives the error of a tag, or nothing for a good one. */
    readonly validate?: ((tag: string) => string | undefined) | undefined;
    /** The only tags that are taken. */
    readonly options?: readonly string[] | undefined;
}): AddedTagsType {
    const { texts, maximum, options, allowDuplicates, validate } = input;
    const tags = [...input.tags];
    const added: string[] = [];
    const refused: string[] = [];
    let refusal: TagRefusalType | undefined;

    /** The same words, in any case. */
    const same = (one: string, other: string): boolean =>
        one.toLowerCase() === other.toLowerCase();

    for (const text of texts) {
        const option = options?.find((one) => same(one, text));
        const tag = option ?? text;
        let why: TagRefusalType | undefined;
        if (options !== undefined && option === undefined) {
            why = { reason: "option" };
        } else if (!allowDuplicates && tags.some((one) => same(one, tag))) {
            why = { reason: "duplicate" };
        } else if (maximum !== undefined && tags.length >= maximum) {
            why = { reason: "maximum" };
        } else {
            const message = validate?.(tag);
            if (message !== undefined) why = { reason: "invalid", message };
        }

        if (why === undefined) {
            tags.push(tag);
            added.push(tag);
        } else {
            refused.push(text);
            refusal ??= why;
        }
    }

    return { tags, added, refused, refusal };
}
