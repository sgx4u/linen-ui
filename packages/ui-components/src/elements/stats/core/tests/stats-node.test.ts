import { expect, test } from "vitest";
import {
    statsDefinition,
    statsClassName,
    statsTrendClassName,
} from "../stats-definition.js";
import fixture from "./stats.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(statsDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(statsClassName()).toBe("flex flex-col wrap-anywhere text-foreground");
    expect(statsTrendClassName("up")).toBe("inline-flex items-center gap-1 text-sm text-success-dark");
    expect(statsTrendClassName("down")).toBe("inline-flex items-center gap-1 text-sm text-danger-dark");
    expect(statsTrendClassName("neutral")).toBe("inline-flex items-center gap-1 text-sm text-muted-foreground");
});
