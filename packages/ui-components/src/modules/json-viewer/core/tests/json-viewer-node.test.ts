import { expect, test } from "vitest";
import {
    entriesOf,
    jsonKindOf,
    jsonPathOf,
    jsonTextOf,
    openPathsOf,
    rangeSizeOf,
} from "../json.js";
import {
    jsonViewerDefinition,
    jsonViewerPartClassName,
} from "../json-viewer-definition.js";
import fixture from "./json-viewer.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(jsonViewerDefinition.schema).toEqual(fixture.schema);
    expect(jsonViewerPartClassName("muted")).toBe("code-comment");
});

test("each value has a kind, and arrays and objects have keys", () => {
    expect(
        [null, [], {}, new Date(0), 1n, undefined, Symbol(), () => 1].map(
            jsonKindOf,
        ),
    ).toEqual([
        "null",
        "array",
        "object",
        "date",
        "bigint",
        "undefined",
        "other",
        "other",
    ]);
    expect(entriesOf([5, 6]).keyAt(1)).toBe(1);
    expect(entriesOf({ a: 1 }).keyAt(0)).toBe("a");
    expect(entriesOf("ab").count).toBe(0);
    expect(entriesOf(new Date(0)).count).toBe(0);
});

test("long lists are split so no level has more than a hundred rows", () => {
    expect([100, 101, 10000, 10001].map(rangeSizeOf)).toEqual([
        1, 100, 100, 10000,
    ]);
});

test("paths are written as in JavaScript", () => {
    expect(jsonPathOf("", "users")).toBe("users");
    expect(jsonPathOf("users", 0)).toBe("users[0]");
    expect(jsonPathOf("users[0]", "name")).toBe("users[0].name");
    expect(jsonPathOf("", "first name")).toBe('["first name"]');
});

test("open paths stop at the depth, at long lists and at a loop", () => {
    const loop: Record<string, unknown> = { a: { b: [1] } };
    loop["self"] = loop;

    expect(openPathsOf(loop, 0)).toEqual([]);
    expect(openPathsOf(loop, 1)).toEqual([""]);
    expect(openPathsOf(loop, Infinity)).toEqual(["", "a", "a.b"]);
    expect(openPathsOf(Array(101).fill([1]), Infinity)).toEqual([""]);
});

test("a copy is JSON, also with a bigint, a loop or nothing at all", () => {
    const shared = { x: 1 };
    const loop: Record<string, unknown> = { one: shared, two: shared, n: 2n };
    loop["self"] = loop;

    expect(JSON.parse(jsonTextOf(loop))).toEqual({
        one: shared,
        two: shared,
        n: "2",
        self: "[Circular]",
    });
    expect(jsonTextOf("a b")).toBe("a b");
    expect(jsonTextOf(undefined)).toBe("undefined");
    expect(jsonTextOf(new Date(0))).toBe('"1970-01-01T00:00:00.000Z"');
});
