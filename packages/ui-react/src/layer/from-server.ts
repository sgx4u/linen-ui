/**
 * Reads what a Server Component hands to a Component of the browser. React
 * wraps an element of it, and the type of an element, until its code has
 * loaded, so neither is what it seems before it is read through this.
 */

/** What React puts in place of a value that a Server Component sent. */
type SentValueType = {
    readonly $$typeof?: unknown;
    readonly _payload?: { readonly then?: unknown } | null;
    readonly _init?: (payload: unknown) => unknown;
};

/**
 * Gives the element, or the type of one, that a Server Component sent. Any
 * other value is given back as it is, and so is a Component of `React.lazy`,
 * whose code is not loaded by a look at it.
 *
 * Call it while rendering: when the value has not arrived, it suspends as React
 * does for the element itself.
 *
 * @example
 * const isOption = fromServer(child.type) === SelectItem;
 *
 * @see {@link Slot} Reads its child through this.
 */
export function fromServer<ValueType>(value: ValueType): ValueType {
    if (typeof value !== "object" || value === null) return value;

    const { $$typeof, _payload, _init } = value as SentValueType;
    if (
        $$typeof !== Symbol.for("react.lazy") ||
        typeof _payload?.then !== "function" ||
        _init === undefined
    ) {
        return value;
    }

    return fromServer(_init(_payload) as ValueType);
}
