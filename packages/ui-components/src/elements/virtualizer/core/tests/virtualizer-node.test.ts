import { expect, test } from "vitest";
import {
    virtualizerDefinition,
    virtualizerClassName,
} from "../virtualizer-definition.js";
import fixture from "./virtualizer.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(virtualizerDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(virtualizerClassName()).toBe("relative size-full overflow-auto");
});
