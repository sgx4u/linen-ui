/**
 * Helpers the page files share. This file is not part of the public
 * entry. Every lookup by a caller-supplied key reads own properties
 * only, so "constructor" or "__proto__" never reaches the prototype.
 */

/** The value stored under `key`, or `undefined` for a missing or inherited key. */
export function ownValue<Value>(
    record: Readonly<Record<string, Value>>,
    key: string,
): Value | undefined {
    return Object.hasOwn(record, key) ? record[key] : undefined;
}

/**
 * Whether two JSON values are the same, whatever the order of the keys. A
 * key that holds `undefined` still counts as a key.
 */
export function isSameValue(left: unknown, right: unknown): boolean {
    if (left === right) return true;
    if (left === null || right === null) return false;
    if (typeof left !== "object" || typeof right !== "object") return false;
    if (Array.isArray(left) !== Array.isArray(right)) return false;

    const one = left as Record<string, unknown>;
    const other = right as Record<string, unknown>;
    const keys = Object.keys(one);

    return (
        keys.length === Object.keys(other).length &&
        keys.every(
            (key) =>
                Object.hasOwn(other, key) && isSameValue(one[key], other[key]),
        )
    );
}

const unsupported = "an unsupported value";

/**
 * `value` as JSON for a reason, or a fixed phrase when it has none.
 * `NaN` and the infinities are named, because JSON would say `null`.
 */
export function describeValue(value: unknown): string {
    try {
        if (typeof value === "number") return String(value);

        return (JSON.stringify(value) as string | undefined) ?? unsupported;
    } catch {
        return unsupported;
    }
}

/** Writes `record[key]` as an own key, so `__proto__` is not an assignment. */
export function setOwnValue(record: object, key: string, value: unknown): void {
    Object.defineProperty(record, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}

/**
 * Whether `value` is an object of keys and values, and not a list, a `Map`,
 * a `Date` or another built-in, whichever realm made it. An instance of a
 * class passes.
 */
export function isPlainObject(
    value: unknown,
): value is Record<string, unknown> {
    return Object.prototype.toString.call(value) === "[object Object]";
}

/** True for an array whose every item is a string; a hole is not one. */
export function isStringList(value: unknown): value is readonly string[] {
    return (
        Array.isArray(value) &&
        Array.from(value as unknown[]).every((item) => typeof item === "string")
    );
}
