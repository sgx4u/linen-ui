/** One thing on an element or a page that several callers need at a time. */

/** What the callers of one key hold. */
export type HoldType = {
    /** How each caller that still holds it lets go. */
    readonly callers: Set<() => void>;
    /** Ends it. */
    readonly stop: () => void;
};

/**
 * Starts something for `key`, or joins what another caller has started for it.
 * It stops when the last caller lets go.
 *
 * @returns A function that lets go. A second call does nothing.
 * @example
 * const watches = new WeakMap<Document, HoldType>();
 * const letGo = holdOne(watches, document, startWatch);
 */
export function holdOne<Key extends WeakKey>(
    holds: WeakMap<Key, HoldType>,
    key: Key,
    start: (key: Key) => () => void,
): () => void {
    const hold = holds.get(key) ?? { callers: new Set(), stop: start(key) };
    holds.set(key, hold);
    const { callers, stop } = hold;
    /** Lets go once, and ends it after the last one. */
    const letGo = (): void => {
        if (!callers.delete(letGo) || callers.size > 0) return;

        holds.delete(key);
        stop();
    };
    callers.add(letGo);

    return letGo;
}
