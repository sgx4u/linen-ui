import { expect, test } from "vitest";
import { agentDefinition } from "../agent-definition.js";
import { parseStackTrace } from "../stack-trace.js";
import fixture from "./agent.fixture.json" with { type: "json" };
import { agentLineDefinition } from "../agent-line-definition.js";
import itemFixture from "./agent-line.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(agentDefinition.schema).toEqual(fixture.schema);
});

test("the message of a stack trace ends at its first frame", () => {
    const { message, frames } = parseStackTrace("\u001B[31mTypeError: No\u001B[0m\nmore\n    at load (/app/a.ts:3:9)\n\nand so on");

    expect(message).toBe("TypeError: No\nmore");
    expect(frames).toHaveLength(1);
    expect(parseStackTrace("Error: no way to a@b.dev:80").frames).toEqual([]);
    expect(parseStackTrace("Only words")).toEqual({
        message: "Only words",
        frames: [],
    });
});

test("what caused the error is in the message", () => {
    expect(
        parseStackTrace("Error: failed\n    at load (/app/a.ts:3:9) {\n  [cause]: Error: refused\n      at query (/app/b.ts:1:2)"),
    ).toMatchObject({
        message: "Error: failed\n[cause]: Error: refused",
        frames: [{ name: "load" }, { name: "query" }],
    });
});

test.each([
    [
        "    at async load (C:\\app\\a.ts:3:9)",
        ["async load", "C:\\app\\a.ts", 3, 9, false],
    ],
    ["    at /app/a.ts:3:9", [undefined, "/app/a.ts", 3, 9, false]],
    ["    at async /app/a.ts:3:9", [undefined, "/app/a.ts", 3, 9, false]],
    [
        "    at node-app/a.ts:3",
        [undefined, "node-app/a.ts", 3, undefined, false],
    ],
    [
        "    at run (/app/node_modules/react/index.js:1:2)",
        ["run", "/app/node_modules/react/index.js", 1, 2, true],
    ],
    [
        "    at run (node_modules/react/index.js:1:2)",
        ["run", "node_modules/react/index.js", 1, 2, true],
    ],
    [
        "    at node:internal/process:1:2",
        [undefined, "node:internal/process", 1, 2, true],
    ],
    [
        "    at map (<anonymous>)",
        ["map", "<anonymous>", undefined, undefined, true],
    ],
    [
        "load@https://a.dev/a.js:3:9",
        ["load", "https://a.dev/a.js", 3, 9, false],
    ],
    [
        "module code@https://a.dev/a.js:3:9",
        ["module code", "https://a.dev/a.js", 3, 9, false],
    ],
    [
        "setTimeout handler*run@https://a.dev/a.js:3:9",
        ["setTimeout handler*run", "https://a.dev/a.js", 3, 9, false],
    ],
    [
        "parse@[native code]",
        ["parse", "[native code]", undefined, undefined, true],
    ],
    ["@https://a.dev/a.js:3:9", [undefined, "https://a.dev/a.js", 3, 9, false]],
])("reads the frame %j", (text, [name, file, line, column, isLibrary]) => {
    expect(parseStackTrace(text).frames).toEqual([
        { name, file, line, column, isLibrary },
    ]);
});

test("the generated schema of the agent line matches its Definition", () => {
    expect(agentLineDefinition.schema).toEqual(itemFixture.schema);
});

test("a promise of Promise.all is no code of the app", () => {
    const { frames } = parseStackTrace("Error: No\n    at async Promise.all (index 0)\n    at async load (src/index.ts:3:9)");

    expect(frames.map(({ isLibrary }) => isLibrary)).toEqual([true, false]);
});

test("a message that is there twice is read once", () => {
    const { message, frames } = parseStackTrace("Error: No\nmore\nError: No\nmore\n    at load (/app/a.ts:3:9)");

    expect(message).toBe("Error: No\nmore");
    expect(frames).toHaveLength(1);
});
