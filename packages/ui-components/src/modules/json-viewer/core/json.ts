/** The logic of the JsonViewer over any value, free of any framework. */

/** The kind of a value, which decides how it is shown. */
export type JsonKindType =
    | "array"
    | "object"
    | "string"
    | "number"
    | "bigint"
    | "boolean"
    | "null"
    | "undefined"
    | "date"
    | "other";

/** How many rows one level of a long array or object has at most. */
export const rangeLimit = 100;

/**
 * Says what kind of value this is.
 *
 * @example
 * jsonKindOf([1]); // "array"
 */
export function jsonKindOf(value: unknown): JsonKindType {
    if (value === null) return "null";
    if (Array.isArray(value)) return "array";
    if (value instanceof Date) return "date";
    const type = typeof value;
    if (type === "function" || type === "symbol") return "other";

    return type;
}

/**
 * Gives the keys inside an array or an object: the indexes of an array, or the
 * own enumerable keys of an object. Every other value has none.
 *
 * @returns How many there are, and the key at each place.
 * @example
 * entriesOf({ a: 1 }).keyAt(0); // "a"
 */
export function entriesOf(value: unknown): {
    readonly count: number;
    readonly keyAt: (place: number) => string | number;
} {
    if (Array.isArray(value)) {
        return { count: value.length, keyAt: (place) => place };
    }
    const keys =
        jsonKindOf(value) === "object" ? Object.keys(value as object) : [];

    return { count: keys.length, keyAt: (place) => keys[place] as string };
}

/**
 * Gives how many places each range of a long list holds, so that no level has
 * more than a hundred rows, or 1 for a list short enough to need none.
 *
 * @example
 * rangeSizeOf(250); // 100
 */
export function rangeSizeOf(count: number): number {
    let size = 1;
    while (count > size * rangeLimit) size *= rangeLimit;

    return size;
}

/**
 * Gives the path of a key inside a path, as written in JavaScript. The root is
 * the empty string.
 *
 * @example
 * jsonPathOf("users", 0); // "users[0]"
 * jsonPathOf("", "first name"); // '["first name"]'
 */
export function jsonPathOf(path: string, key: string | number): string {
    if (typeof key === "number") return `${path}[${String(key)}]`;
    if (!/^[\p{ID_Start}$_][\p{ID_Continue}$]*$/u.test(key)) {
        return `${path}[${JSON.stringify(key)}]`;
    }

    return path === "" ? key : `${path}.${key}`;
}

/**
 * Gives the paths of the arrays and objects that are above a depth, which start
 * open. The root is at depth 0, and a value inside itself is not gone into.
 *
 * @example
 * openPathsOf({ a: { b: {} } }, 1); // [""]
 */
export function openPathsOf(value: unknown, depth: number): readonly string[] {
    const open: string[] = [];
    const walk = (
        inside: unknown,
        path: string,
        above: readonly unknown[],
    ): void => {
        const { count, keyAt } = entriesOf(inside);
        if (above.length >= depth || count === 0 || above.includes(inside)) {
            return;
        }
        open.push(path);
        // Ranges start closed, so nothing under a long list is open.
        if (rangeSizeOf(count) > 1) return;

        for (let place = 0; place < count; place += 1) {
            const key = keyAt(place);
            walk(
                (inside as Record<string | number, unknown>)[key],
                jsonPathOf(path, key),
                [...above, inside],
            );
        }
    };
    walk(value, "", []);

    return open;
}

/**
 * Gives the text a copy of a value puts on the clipboard: a string as it is, and
 * every other value as indented JSON. A bigint is written as a string, a value
 * inside itself as `"[Circular]"`, and a value JSON cannot hold, such as
 * `undefined`, by its name.
 *
 * @example
 * jsonTextOf(1n); // '"1"'
 */
export function jsonTextOf(value: unknown): string {
    if (typeof value === "string") return value;

    // The objects around the one that is written, the outermost first.
    const above: unknown[] = [];
    const text = JSON.stringify(
        value,
        function (this: unknown, _key, inside: unknown) {
            while (above.length > 0 && above.at(-1) !== this) above.pop();
            if (typeof inside === "bigint") return String(inside);
            if (typeof inside !== "object" || inside === null) return inside;
            if (above.includes(inside)) return "[Circular]";
            above.push(inside);

            return inside;
        },
        2,
    ) as string | undefined;

    return text ?? String(value);
}
