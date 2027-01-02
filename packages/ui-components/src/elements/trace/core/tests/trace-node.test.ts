import { expect, test } from "vitest";
import { traceDefinition } from "../trace-definition.js";
import fixture from "./trace.fixture.json" with { type: "json" };
import { traceItemDefinition } from "../trace-item-definition.js";
import itemFixture from "./trace-item.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(traceDefinition.schema).toEqual(fixture.schema);
});

test("the generated schema of the trace item matches its Definition", () => {
    expect(traceItemDefinition.schema).toEqual(itemFixture.schema);
});
