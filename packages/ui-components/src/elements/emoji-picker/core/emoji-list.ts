/** The emoji of the picker, listed once for each highest version. */

import { listEmojis } from "@sgx4u/string";

/** One emoji of the list, as the toolkit gives it. */
export type ListedEmojiType = ReturnType<typeof listEmojis>[number];

/** The name of a group of emoji. */
export type EmojiGroupNameType = ListedEmojiType["group"];

/**
 * The emoji whose skin tones came in a later version than they did, and that
 * version.
 */
const laterTones: readonly (readonly [emoji: RegExp, version: number])[] = [
    [/^(?:👯|🤼)/u, 17],
    [/^🤝/u, 14],
    [/^(?:💏|💑|(?:👨|👩)\u200d❤)/u, 13.1],
    [/^(?:👫|👬|👭)/u, 12],
];

/** Every emoji up to a version, with the skin tones up to it. */
export type EmojiListType = {
    /** The groups with their emoji, in the order of an emoji picker. */
    readonly groups: readonly {
        readonly name: EmojiGroupNameType;
        readonly emojis: readonly ListedEmojiType[];
    }[];
    /** Each emoji by its characters. */
    readonly byEmoji: ReadonlyMap<string, ListedEmojiType>;
};

/** The lists made so far. A list is long to make and never changes. */
const made = new Map<number, EmojiListType>();

/**
 * Gives every emoji up to `maximumVersion`. One whose skin tones are of a later
 * version has none. It is made on the first call and kept, so later calls give
 * the same list.
 *
 * @example
 * emojiListOf(15).groups[0]?.emojis[0]?.emoji; // "😀"
 */
export function emojiListOf(maximumVersion: number): EmojiListType {
    const kept = made.get(maximumVersion);
    if (kept !== undefined) return kept;

    const byEmoji = new Map<string, ListedEmojiType>();
    const groups = new Map<EmojiGroupNameType, ListedEmojiType[]>();
    for (const listed of listEmojis({ maximumVersion })) {
        const one = {
            ...listed,
            hasSkinTones:
                listed.hasSkinTones &&
                !laterTones.some(
                    ([emoji, version]) =>
                        version > maximumVersion && emoji.test(listed.emoji),
                ),
        };
        byEmoji.set(one.emoji, one);
        const group = groups.get(one.group);
        if (group === undefined) groups.set(one.group, [one]);
        else group.push(one);
    }
    const list = {
        groups: [...groups].map(([name, emojis]) => ({ name, emojis })),
        byEmoji,
    };
    made.set(maximumVersion, list);

    return list;
}
