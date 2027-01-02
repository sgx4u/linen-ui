import { expect, test } from "vitest";
import {
    skeletonDefinition,
    skeletonClassName,
} from "../skeleton-definition.js";
import fixture from "./skeleton.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(skeletonDefinition.schema).toEqual(fixture.schema);
});

test("the class-name helpers return the classes", () => {
    expect(skeletonClassName({ shape: "line", animation: "pulse" })).toBe("bg-muted forced-colors:outline h-4 w-full overflow-hidden rounded-md before:block before:w-24 animate-pulse motion-reduce:animate-none");
    expect(skeletonClassName({ shape: "block", animation: "pulse" })).toBe("bg-muted forced-colors:outline h-24 w-full overflow-hidden rounded-md before:block before:w-24 animate-pulse motion-reduce:animate-none");
    expect(skeletonClassName({ shape: "circle", animation: "pulse" })).toBe("bg-muted forced-colors:outline size-10 shrink-0 rounded-full animate-pulse motion-reduce:animate-none");
});
